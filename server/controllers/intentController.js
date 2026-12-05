import { detectIntentWithAI } from '../services/intentEngine/llmProvider.js';
import { buildAdaptiveWorkspace } from '../services/adaptationEngine/adaptationEngine.js';
import {
  applyFeedback,
  getOrCreatePreferences,
  getPersonalizationSummary,
  recordInteraction,
  resetPersonalization,
} from '../services/personalizationEngine/personalizationEngine.js';
import { COMPONENT_REGISTRY } from '../services/adaptationEngine/componentRegistry.js';

export async function analyzeIntent(req, res, next) {
  try {
    const { prompt } = req.body || {};
    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ success: false, error: 'A natural language prompt is required.' });
    }

    const intentResult = await detectIntentWithAI(prompt.trim());
    res.json({ success: true, data: intentResult });
  } catch (err) {
    next(err);
  }
}

export async function adaptWorkspace(req, res, next) {
  try {
    const {
      prompt = '',
      sessionId = 'default-demo-user',
      screenContext = {},
      overrideDensity = null,
      skipHistory = false,
    } = req.body || {};

    const intentResult = await detectIntentWithAI(prompt.trim() || 'Show default overview');
    const prefs = await getOrCreatePreferences(sessionId);

    const adaptedConfig = buildAdaptiveWorkspace({
      intentResult,
      preferences: prefs,
      screenContext,
      overrideDensity,
    });

    if (!skipHistory && prompt.trim()) {
      await recordInteraction({
        sessionId,
        prompt: prompt.trim(),
        intentResult,
        screenContext: {
          ...screenContext,
          density: adaptedConfig.density,
        },
      });
    }

    res.json({
      success: true,
      intentAnalysis: intentResult,
      workspace: adaptedConfig,
    });
  } catch (err) {
    next(err);
  }
}

export async function submitFeedback(req, res, next) {
  try {
    const {
      sessionId = 'default-demo-user',
      intent = 'default_overview',
      prompt = '',
      ratingType,
      activeComponents = [],
      screenContext = {},
    } = req.body || {};

    if (!['useful', 'more_details', 'simpler', 'not_wanted'].includes(ratingType)) {
      return res.status(400).json({ success: false, error: 'Invalid ratingType.' });
    }

    const { prefs, feedbackDoc, adjustments } = await applyFeedback({
      sessionId,
      intent,
      prompt,
      ratingType,
      activeComponents,
    });

    // Immediately recompute adapted workspace using updated preferences so the UI reacts live!
    const intentResult = await detectIntentWithAI(prompt || intent.replace(/_/g, ' '));
    const updatedWorkspace = buildAdaptiveWorkspace({
      intentResult,
      preferences: prefs,
      screenContext,
      overrideDensity: adjustments.preferredDensity,
    });

    res.json({
      success: true,
      message:
        ratingType === 'useful'
          ? 'Feedback saved. Component priorities reinforced in MongoDB.'
          : ratingType === 'more_details'
          ? 'Expanded workspace density & promoted detailed diagnostic widgets.'
          : ratingType === 'simpler'
          ? 'Simplified workspace density & collapsed secondary telemetry.'
          : 'Noted preference. Demoted current widget mix for future adaptations.',
      feedback: feedbackDoc,
      adjustments,
      workspace: updatedWorkspace,
    });
  } catch (err) {
    next(err);
  }
}

export async function getPersonalization(req, res, next) {
  try {
    const { sessionId = 'default-demo-user' } = req.query;
    const summary = await getPersonalizationSummary(sessionId);
    res.json({ success: true, data: summary, registry: COMPONENT_REGISTRY });
  } catch (err) {
    next(err);
  }
}

export async function resetPersonalizationState(req, res, next) {
  try {
    const { sessionId = 'default-demo-user' } = req.body || {};
    const summary = await resetPersonalization(sessionId);
    res.json({ success: true, message: 'Personalization history and learned weights reset.', data: summary });
  } catch (err) {
    next(err);
  }
}
