import { UserPreference } from '../../models/UserPreference.js';
import { Feedback } from '../../models/Feedback.js';
import { InteractionHistory } from '../../models/InteractionHistory.js';
import { COMPONENT_REGISTRY } from '../adaptationEngine/componentRegistry.js';

export async function getOrCreatePreferences(sessionId = 'default-demo-user') {
  let prefs = await UserPreference.findOne({ sessionId });
  if (!prefs) {
    prefs = await UserPreference.create({ sessionId });
  }
  return prefs;
}

export async function recordInteraction({
  sessionId = 'default-demo-user',
  prompt,
  intentResult,
  screenContext = {},
}) {
  const prefs = await getOrCreatePreferences(sessionId);

  prefs.totalAdaptations += 1;
  prefs.lastAdaptedIntent = intentResult.intent;

  const currentCount = prefs.interactionCounts.get(intentResult.intent) || 0;
  prefs.interactionCounts.set(intentResult.intent, currentCount + 1);

  // Boost components frequently needed by repeated workflows slightly
  for (const compId of intentResult.visibleSections || []) {
    if (COMPONENT_REGISTRY[compId]) {
      const prev = prefs.componentBoosts.get(compId) || 0;
      prefs.componentBoosts.set(compId, Math.min(30, prev + 1.5));
    }
  }

  await prefs.save();

  const historyEntry = await InteractionHistory.create({
    sessionId,
    prompt,
    detectedIntent: intentResult.intent,
    intentLabel: intentResult.label,
    engineSource: intentResult.engineSource || 'rule-based',
    priority: intentResult.priority,
    layout: intentResult.layout,
    visibleSections: intentResult.visibleSections || [],
    navigation: intentResult.navigation || [],
    screenContext: {
      device: screenContext.device || 'desktop',
      viewportWidth: screenContext.viewportWidth || 1440,
      density: screenContext.density || prefs.preferredDensity,
    },
  });

  return { prefs, historyEntry };
}

export async function applyFeedback({
  sessionId = 'default-demo-user',
  intent,
  prompt = '',
  ratingType,
  activeComponents = [],
}) {
  const prefs = await getOrCreatePreferences(sessionId);
  const adjustments = {
    preferredDensity: prefs.preferredDensity,
    boostedComponents: [],
    demotedComponents: [],
    detailScoreDelta: 0,
  };

  if (ratingType === 'useful') {
    prefs.positiveFeedbackCount += 1;
    for (const compId of activeComponents.slice(0, 6)) {
      if (COMPONENT_REGISTRY[compId]) {
        const prev = prefs.componentBoosts.get(compId) || 0;
        prefs.componentBoosts.set(compId, Math.min(35, prev + 4));
        adjustments.boostedComponents.push(compId);
      }
    }
  } else if (ratingType === 'more_details') {
    prefs.detailPreferenceScore = Math.min(50, prefs.detailPreferenceScore + 10);
    prefs.preferredDensity = 'detailed';
    adjustments.preferredDensity = 'detailed';
    adjustments.detailScoreDelta = 10;

    // Boost detailed diagnostic and tabular components
    const detailedIds = [
      'failedTransactions',
      'pendingQueue',
      'recentTransactions',
      'rootCause',
      'relatedEvents',
      'performanceAnalytics',
    ];
    for (const id of detailedIds) {
      const prev = prefs.componentBoosts.get(id) || 0;
      prefs.componentBoosts.set(id, Math.min(35, prev + 8));
      adjustments.boostedComponents.push(id);
    }
  } else if (ratingType === 'simpler') {
    prefs.detailPreferenceScore = Math.max(-50, prefs.detailPreferenceScore - 10);
    prefs.preferredDensity = 'compact';
    adjustments.preferredDensity = 'compact';
    adjustments.detailScoreDelta = -10;

    const heavyIds = ['performanceAnalytics', 'geographicDistribution', 'recentActivities', 'apiResponseTime'];
    for (const id of heavyIds) {
      const prev = prefs.componentBoosts.get(id) || 0;
      prefs.componentBoosts.set(id, Math.max(-25, prev - 7));
      adjustments.demotedComponents.push(id);
    }
  } else if (ratingType === 'not_wanted') {
    prefs.detailPreferenceScore = Math.max(-50, prefs.detailPreferenceScore - 3);
    for (const compId of activeComponents.slice(0, 4)) {
      if (COMPONENT_REGISTRY[compId]) {
        const prev = prefs.componentBoosts.get(compId) || 0;
        prefs.componentBoosts.set(compId, Math.max(-25, prev - 5));
        adjustments.demotedComponents.push(compId);
      }
    }
  }

  await prefs.save();

  const feedbackDoc = await Feedback.create({
    sessionId,
    intent,
    prompt,
    ratingType,
    appliedAdjustments: adjustments,
  });

  return { prefs, feedbackDoc, adjustments };
}

export async function getPersonalizationSummary(sessionId = 'default-demo-user') {
  const prefs = await getOrCreatePreferences(sessionId);
  const [recentHistory, recentFeedback] = await Promise.all([
    InteractionHistory.find({ sessionId }).sort({ timestamp: -1 }).limit(20).lean(),
    Feedback.find({ sessionId }).sort({ timestamp: -1 }).limit(20).lean(),
  ]);

  const boostsObj = Object.fromEntries(prefs.componentBoosts || new Map());
  const countsObj = Object.fromEntries(prefs.interactionCounts || new Map());

  return {
    preferences: {
      sessionId: prefs.sessionId,
      preferredDensity: prefs.preferredDensity,
      componentBoosts: boostsObj,
      interactionCounts: countsObj,
      totalAdaptations: prefs.totalAdaptations,
      positiveFeedbackCount: prefs.positiveFeedbackCount,
      detailPreferenceScore: prefs.detailPreferenceScore,
      lastAdaptedIntent: prefs.lastAdaptedIntent,
    },
    recentHistory,
    recentFeedback,
  };
}

export async function resetPersonalization(sessionId = 'default-demo-user') {
  await UserPreference.findOneAndUpdate(
    { sessionId },
    {
      preferredDensity: 'comfortable',
      componentBoosts: new Map(),
      interactionCounts: new Map(),
      totalAdaptations: 0,
      positiveFeedbackCount: 0,
      detailPreferenceScore: 0,
      lastAdaptedIntent: null,
    },
    { upsert: true, new: true }
  );
  await Feedback.deleteMany({ sessionId });
  await InteractionHistory.deleteMany({ sessionId });
  return getPersonalizationSummary(sessionId);
}
