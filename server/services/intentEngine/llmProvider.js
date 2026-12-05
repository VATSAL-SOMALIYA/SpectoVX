import {
  ALLOWED_COMPONENT_IDS,
  ALLOWED_LAYOUTS,
  validateComponentList,
  validateLayout,
} from '../adaptationEngine/componentRegistry.js';
import { analyzeIntentRuleBased, INTENT_SCENARIOS } from './ruleBasedEngine.js';

function extractJsonObject(rawText = '') {
  const cleaned = rawText
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1) {
    throw new Error('No JSON object found in LLM response');
  }
  return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
}

function sanitizeAndValidateIntentResult(parsed, fallback) {
  const knownIntents = Object.keys(INTENT_SCENARIOS);
  const intent =
    typeof parsed.intent === 'string' && knownIntents.includes(parsed.intent)
      ? parsed.intent
      : fallback.intent;

  const visibleSections = validateComponentList(parsed.visibleSections);
  const secondarySections = validateComponentList(parsed.secondarySections);
  const hiddenSections = validateComponentList(parsed.hiddenSections);

  const validVisible = visibleSections.length > 0 ? visibleSections : fallback.visibleSections;
  const validNavigation =
    Array.isArray(parsed.navigation) && parsed.navigation.length > 0
      ? parsed.navigation.slice(0, 6).map((n) => String(n).slice(0, 32))
      : fallback.navigation;

  return {
    intent,
    label: typeof parsed.label === 'string' && parsed.label.trim() ? parsed.label.trim().slice(0, 60) : fallback.label,
    objective:
      typeof parsed.objective === 'string' && parsed.objective.trim()
        ? parsed.objective.trim().slice(0, 220)
        : fallback.objective,
    priority: ['critical', 'high', 'medium', 'low'].includes(parsed.priority)
      ? parsed.priority
      : fallback.priority,
    urgency: ['critical', 'high', 'medium', 'low'].includes(parsed.urgency)
      ? parsed.urgency
      : fallback.urgency,
    layout: validateLayout(parsed.layout || fallback.layout),
    entities: Array.isArray(parsed.entities) ? parsed.entities.slice(0, 8).map(String) : fallback.entities,
    requiredActions: Array.isArray(parsed.requiredActions)
      ? parsed.requiredActions.slice(0, 6).map(String)
      : fallback.requiredActions,
    visibleSections: validVisible,
    secondarySections: secondarySections.length > 0 ? secondarySections : fallback.secondarySections || [],
    hiddenSections: hiddenSections.length > 0 ? hiddenSections : fallback.hiddenSections || [],
    navigation: validNavigation,
    reasoning:
      typeof parsed.reasoning === 'string' && parsed.reasoning.trim()
        ? parsed.reasoning.trim().slice(0, 300)
        : fallback.reasoning,
    confidence: typeof parsed.confidence === 'number' ? Math.min(1, Math.max(0.5, parsed.confidence)) : 0.92,
  };
}

function buildSystemPrompt() {
  return `You are the WebMorph AI Intent & UI Configuration Engine.
Given a user's natural language command in an enterprise payment & operations monitoring platform, return ONLY valid JSON (no markdown) describing how the workspace must reconfigure.

Allowed intent values: ${Object.keys(INTENT_SCENARIOS).join(', ')}
Allowed layout values: ${ALLOWED_LAYOUTS.join(', ')}
Allowed component IDs (ONLY choose from this exact list):
${ALLOWED_COMPONENT_IDS.join(', ')}

Return JSON matching:
{
  "intent": "...",
  "label": "Short human-readable workspace title (3-5 words)",
  "objective": "One sentence describing the user's primary goal",
  "priority": "critical|high|medium|low",
  "urgency": "critical|high|medium|low",
  "layout": "...",
  "entities": ["..."],
  "requiredActions": ["..."],
  "visibleSections": ["..."],
  "secondarySections": ["..."],
  "hiddenSections": ["..."],
  "navigation": ["..."],
  "reasoning": "Brief explanation of why these components were prioritized",
  "confidence": 0.95
}`;
}

class GeminiProvider {
  async analyze(prompt) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      throw new Error('GEMINI_API_KEY not configured');
    }
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: `${buildSystemPrompt()}\n\nUser command: "${prompt}"` }],
          },
        ],
        generationConfig: {
          temperature: 0.15,
          responseMimeType: 'application/json',
        },
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      throw new Error(`Gemini API HTTP ${response.status}`);
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return extractJsonObject(text);
  }
}

class OpenAICompatibleProvider {
  async analyze(prompt) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY not configured');
    }
    const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.15,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: buildSystemPrompt() },
          { role: 'user', content: `User command: "${prompt}"` },
        ],
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API HTTP ${response.status}`);
    }

    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content || '';
    return extractJsonObject(text);
  }
}

const PROVIDERS = {
  gemini: new GeminiProvider(),
  openai: new OpenAICompatibleProvider(),
};

export async function detectIntentWithAI(prompt) {
  const fallback = analyzeIntentRuleBased(prompt);
  const selectedProvider = (process.env.LLM_PROVIDER || 'gemini').toLowerCase();

  if (selectedProvider === 'rule-based' || !PROVIDERS[selectedProvider]) {
    return fallback;
  }

  try {
    const rawResult = await PROVIDERS[selectedProvider].analyze(prompt);
    const validated = sanitizeAndValidateIntentResult(rawResult, fallback);
    return {
      ...validated,
      engineSource: selectedProvider,
    };
  } catch (err) {
    console.warn(`[IntentEngine] ${selectedProvider} unavailable (${err.message}); using rule-based fallback.`);
    return {
      ...fallback,
      fallbackNotice: `LLM provider unavailable (${err.message}); resolved via rule-based intent engine.`,
    };
  }
}
