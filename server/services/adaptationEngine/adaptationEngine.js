import {
  COMPONENT_REGISTRY,
  DEFAULT_DASHBOARD_WIDGET_IDS,
  validateComponentList,
} from './componentRegistry.js';

function computeResponsiveSpan(componentMeta, zone, device, density, rankIndex) {
  if (device === 'mobile') {
    return 'col-span-12';
  }
  if (device === 'tablet') {
    if (zone === 'primary' && (componentMeta.defaultSize === 'full' || rankIndex < 2)) {
      return 'col-span-12';
    }
    return componentMeta.category === 'kpi' ? 'col-span-6' : 'col-span-12';
  }

  // Desktop layout sizing
  if (zone === 'secondary') {
    return componentMeta.category === 'kpi' ? 'col-span-12 md:col-span-6 xl:col-span-3' : 'col-span-12 md:col-span-6';
  }

  if (componentMeta.defaultSize === 'full') {
    return 'col-span-12';
  }
  if (componentMeta.defaultSize === 'lg') {
    return density === 'compact' ? 'col-span-12 lg:col-span-6' : 'col-span-12 xl:col-span-6';
  }
  if (componentMeta.defaultSize === 'md') {
    return 'col-span-12 md:col-span-6 xl:col-span-4';
  }
  // KPI 'sm'
  if (rankIndex === 0 && componentMeta.interactionImportance === 'critical') {
    return 'col-span-12 sm:col-span-6 xl:col-span-3';
  }
  return 'col-span-12 sm:col-span-6 xl:col-span-3';
}

export function buildAdaptiveWorkspace({
  intentResult,
  preferences,
  screenContext = {},
  overrideDensity = null,
}) {
  const device = screenContext.device || 'desktop';
  const effectiveDensity = overrideDensity || preferences?.preferredDensity || 'comfortable';
  const boosts = preferences?.componentBoosts
    ? preferences.componentBoosts instanceof Map
      ? Object.fromEntries(preferences.componentBoosts)
      : preferences.componentBoosts
    : {};
  const detailScore = preferences?.detailPreferenceScore || 0;

  // Default 20-widget overview layout
  if (intentResult.intent === 'default_overview' || intentResult.layout === 'default') {
    const primaryWidgets = DEFAULT_DASHBOARD_WIDGET_IDS.map((id, idx) => {
      const meta = COMPONENT_REGISTRY[id];
      const boost = boosts[id] || 0;
      const relevanceScore = Math.min(100, Math.max(40, Math.round(meta.basePriority + boost * 0.5)));
      return {
        ...meta,
        relevanceScore,
        zone: 'primary',
        highlighted: boost >= 10,
        spanClass: computeResponsiveSpan(meta, 'primary', device, effectiveDensity, idx),
        order: idx,
      };
    });

    return {
      intent: 'default_overview',
      label: 'Full Operations Dashboard',
      objective: intentResult.objective,
      priority: 'medium',
      urgency: 'low',
      layout: 'default',
      engineSource: intentResult.engineSource || 'rule-based',
      confidence: intentResult.confidence || 1,
      reasoning: intentResult.reasoning,
      fallbackNotice: intentResult.fallbackNotice || null,
      isAdapted: false,
      density: effectiveDensity,
      device,
      visibleSections: DEFAULT_DASHBOARD_WIDGET_IDS,
      hiddenSections: [],
      navigation: intentResult.navigation,
      primaryWidgets,
      secondaryWidgets: [],
      hiddenWidgets: [],
      personalizationApplied: {
        preferredDensity: preferences?.preferredDensity || 'comfortable',
        detailPreferenceScore: detailScore,
        boostedIds: Object.keys(boosts).filter((k) => boosts[k] > 0),
      },
    };
  }

  // Adaptive workspace scoring across ALL registered components
  const primarySet = new Set(validateComponentList(intentResult.visibleSections));
  const secondarySet = new Set(validateComponentList(intentResult.secondarySections));
  const hiddenSet = new Set(validateComponentList(intentResult.hiddenSections));

  // If user prefers more details (from feedback), promote tabular/diagnostic components
  if (detailScore >= 10) {
    if (primarySet.has('failedTransactionsKpi') && !primarySet.has('failedTransactions')) {
      primarySet.add('failedTransactions');
    }
    if (primarySet.has('revenueOverview') && !primarySet.has('recentTransactions')) {
      secondarySet.add('recentTransactions');
    }
  }

  const scored = Object.values(COMPONENT_REGISTRY).map((meta) => {
    let score = meta.basePriority * 0.35;

    if (primarySet.has(meta.id)) {
      const idx = [...primarySet].indexOf(meta.id);
      score += 55 - idx * 2;
    } else if (secondarySet.has(meta.id)) {
      score += 24;
    } else if (hiddenSet.has(meta.id)) {
      score -= 18;
    } else if (!meta.isDefaultDashboard) {
      // Specialized adaptive modules stay hidden unless relevant to the intent
      score -= 30;
    }

    // Apply persisted user preference boosts
    const personalBoost = boosts[meta.id] || 0;
    score += personalBoost;

    // Apply detail preference adjustment
    if (detailScore > 0 && ['transactions', 'diagnostics'].includes(meta.category)) {
      score += Math.min(12, detailScore * 0.4);
    } else if (detailScore < 0 && meta.defaultSize === 'lg') {
      score -= Math.min(10, Math.abs(detailScore) * 0.3);
    }

    const relevanceScore = Math.max(5, Math.min(99, Math.round(score)));
    return {
      ...meta,
      relevanceScore,
      personalBoost,
    };
  });

  scored.sort((a, b) => b.relevanceScore - a.relevanceScore);

  const primaryLimit =
    effectiveDensity === 'compact' || device === 'mobile'
      ? 5
      : effectiveDensity === 'detailed'
      ? 10
      : 8;

  const primaryWidgets = [];
  const secondaryWidgets = [];
  const hiddenWidgets = [];

  for (const item of scored) {
    const explicitlyVisible = primarySet.has(item.id);
    const explicitlyHidden = hiddenSet.has(item.id);

    if ((explicitlyVisible || item.relevanceScore >= 72) && primaryWidgets.length < primaryLimit && !explicitlyHidden) {
      primaryWidgets.push({
        ...item,
        zone: 'primary',
        highlighted: item.relevanceScore >= 82 || explicitlyVisible,
        spanClass: computeResponsiveSpan(item, 'primary', device, effectiveDensity, primaryWidgets.length),
        order: primaryWidgets.length,
      });
    } else if (
      item.isDefaultDashboard &&
      !explicitlyHidden &&
      item.relevanceScore >= 38 &&
      secondaryWidgets.length < (effectiveDensity === 'compact' ? 3 : 6)
    ) {
      secondaryWidgets.push({
        ...item,
        zone: 'secondary',
        highlighted: false,
        spanClass: computeResponsiveSpan(item, 'secondary', device, effectiveDensity, secondaryWidgets.length),
        order: secondaryWidgets.length,
      });
    } else if (secondarySet.has(item.id) && secondaryWidgets.length < 6) {
      secondaryWidgets.push({
        ...item,
        zone: 'secondary',
        highlighted: false,
        spanClass: computeResponsiveSpan(item, 'secondary', device, effectiveDensity, secondaryWidgets.length),
        order: secondaryWidgets.length,
      });
    } else {
      hiddenWidgets.push({
        ...item,
        zone: 'hidden',
      });
    }
  }

  return {
    intent: intentResult.intent,
    label: intentResult.label,
    objective: intentResult.objective,
    priority: intentResult.priority,
    urgency: intentResult.urgency,
    layout: intentResult.layout,
    entities: intentResult.entities || [],
    requiredActions: intentResult.requiredActions || [],
    engineSource: intentResult.engineSource || 'rule-based',
    confidence: intentResult.confidence || 0.9,
    reasoning: intentResult.reasoning,
    fallbackNotice: intentResult.fallbackNotice || null,
    isAdapted: true,
    density: effectiveDensity,
    device,
    visibleSections: primaryWidgets.map((w) => w.id),
    secondarySectionIds: secondaryWidgets.map((w) => w.id),
    hiddenSections: hiddenWidgets.map((w) => w.id),
    navigation: intentResult.navigation,
    primaryWidgets,
    secondaryWidgets,
    hiddenWidgets,
    personalizationApplied: {
      preferredDensity: preferences?.preferredDensity || 'comfortable',
      detailPreferenceScore: detailScore,
      boostedIds: Object.keys(boosts).filter((k) => boosts[k] > 0),
    },
  };
}
