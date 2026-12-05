// Rule-based deterministic fallback intent engine.
// Used when Gemini API key is absent, rate-limited, or unavailable.

export const INTENT_SCENARIOS = {
  investigate_failed_transactions: {
    intent: 'investigate_failed_transactions',
    label: 'Investigate Failed Transactions',
    objective: 'Inspect failed transactions, identify root causes, trace correlated system events, and execute resolution actions.',
    priority: 'high',
    urgency: 'high',
    layout: 'investigation',
    entities: ['Transaction:failed', 'GatewayError', 'SystemEvent'],
    requiredActions: ['retry_transaction', 'mark_resolved', 'escalate_incident', 'generate_report'],
    visibleSections: [
      'failedTransactionsKpi',
      'transactionSuccessRate',
      'failedTransactions',
      'rootCause',
      'relatedEvents',
      'resolution',
      'failureTrends',
      'errorDistribution',
    ],
    secondarySections: ['recentAlerts', 'apiResponseTime', 'riskIndicators'],
    hiddenSections: ['revenueOverview', 'geographicDistribution', 'activeUsers', 'paymentMethodDistribution'],
    navigation: ['Failed Transactions', 'Root Cause', 'Related Events', 'Resolution'],
    reasoning: 'Detected failure investigation workflow. Prioritizing failed transaction table, root cause breakdown, correlated logs, and resolution controls.',
  },

  high_failure_anomaly: {
    intent: 'high_failure_anomaly',
    label: 'High Failure Rate Anomalies',
    objective: 'Surface gateways, payment methods, and regions experiencing unusually elevated failure rates.',
    priority: 'critical',
    urgency: 'critical',
    layout: 'anomaly_triage',
    entities: ['Transaction:failed', 'FailureTrend', 'RiskIndicator'],
    requiredActions: ['inspect_gateway', 'retry_transaction', 'escalate_incident'],
    visibleSections: [
      'failedTransactionsKpi',
      'failureTrends',
      'errorDistribution',
      'rootCause',
      'failedTransactions',
      'riskIndicators',
      'relatedEvents',
      'resolution',
    ],
    secondarySections: ['apiResponseTime', 'serverStatus', 'recentAlerts'],
    hiddenSections: ['revenueOverview', 'activeUsers', 'geographicDistribution'],
    navigation: ['Failure Anomalies', 'Root Cause', 'Failed Transactions', 'Resolution'],
    reasoning: 'Detected anomaly triage request for high failure rates. Surfacing failure trend spikes, error distribution, and affected transaction records.',
  },

  root_cause_payment_failures: {
    intent: 'root_cause_payment_failures',
    label: 'Root Cause of Payment Failures',
    objective: 'Diagnose underlying gateway, API, database, and authentication bottlenecks causing payment failures.',
    priority: 'high',
    urgency: 'high',
    layout: 'investigation',
    entities: ['FailureCategory', 'Gateway', 'SystemEvent', 'APIError'],
    requiredActions: ['inspect_logs', 'escalate_incident', 'generate_report'],
    visibleSections: [
      'rootCause',
      'errorDistribution',
      'relatedEvents',
      'apiResponseTime',
      'failedTransactions',
      'resolution',
    ],
    secondarySections: ['serverStatus', 'systemHealth', 'failureTrends'],
    hiddenSections: ['revenueOverview', 'activeUsers', 'geographicDistribution', 'paymentMethodDistribution'],
    navigation: ['Root Cause', 'Error Distribution', 'Related Events', 'Resolution'],
    reasoning: 'Detected diagnostic root-cause intent. Elevating failure categorization, gateway diagnostics, API latency correlation, and resolution playbooks.',
  },

  analyze_revenue_performance: {
    intent: 'analyze_revenue_performance',
    label: 'Analyze Revenue Performance',
    objective: 'Evaluate gross and net revenue velocity, daily trends, payment method share, regional performance, and revenue anomalies.',
    priority: 'medium',
    urgency: 'low',
    layout: 'revenue_analytics',
    entities: ['Revenue', 'PaymentMethod', 'Region', 'Transaction:success'],
    requiredActions: ['compare_periods', 'filter_region', 'export_summary'],
    visibleSections: [
      'revenueOverview',
      'totalTransactions',
      'transactionSuccessRate',
      'revenueDeepDive',
      'transactionVolumeGraph',
      'paymentMethodDistribution',
      'geographicDistribution',
    ],
    secondarySections: ['successfulTransactions', 'activeUsers', 'recentTransactions'],
    hiddenSections: ['serverStatus', 'errorDistribution', 'apiResponseTime', 'pendingQueue'],
    navigation: ['Revenue Overview', 'Daily Comparison', 'Payment Methods', 'Top Regions'],
    reasoning: 'Detected revenue analysis intent. Expanding revenue KPIs, daily comparison charts, payment method breakdown, and regional performance.',
  },

  monitor_system_health: {
    intent: 'monitor_system_health',
    label: 'Critical Alerts & System Health',
    objective: 'Monitor infrastructure uptime, API latency, database health, error rates, and critical alerts.',
    priority: 'critical',
    urgency: 'critical',
    layout: 'system_health',
    entities: ['ServerNode', 'SystemEvent:critical', 'APILatency', 'Database'],
    requiredActions: ['acknowledge_alert', 'inspect_node', 'escalate_incident'],
    visibleSections: [
      'systemHealth',
      'criticalAlertsPanel',
      'serverStatus',
      'apiResponseTime',
      'errorDistribution',
      'performanceAnalytics',
      'relatedEvents',
    ],
    secondarySections: ['recentAlerts', 'failureTrends', 'riskIndicators'],
    hiddenSections: ['revenueOverview', 'geographicDistribution', 'paymentMethodDistribution', 'activeUsers'],
    navigation: ['System Health', 'Critical Alerts', 'Server & API', 'Incident Timeline'],
    reasoning: 'Detected infrastructure and critical alert monitoring intent. Prioritizing live server telemetry, latency curves, and active alerts.',
  },

  resolve_pending_transactions: {
    intent: 'resolve_pending_transactions',
    label: 'Resolve Pending Transactions',
    objective: 'Triage stuck or awaiting-settlement pending transactions by duration and priority, and trigger retries or resolutions.',
    priority: 'high',
    urgency: 'high',
    layout: 'pending_resolution',
    entities: ['Transaction:pending', 'GatewayQueue', 'ResolutionAction'],
    requiredActions: ['retry_transaction', 'mark_resolved', 'batch_retry'],
    visibleSections: [
      'pendingTransactionsKpi',
      'pendingQueue',
      'resolution',
      'relatedEvents',
      'apiResponseTime',
    ],
    secondarySections: ['systemHealth', 'recentAlerts', 'transactionSuccessRate'],
    hiddenSections: ['revenueOverview', 'geographicDistribution', 'activeUsers', 'paymentMethodDistribution'],
    navigation: ['Pending Queue', 'Priority Triage', 'Resolution', 'Related Events'],
    reasoning: 'Detected pending transaction resolution workflow. Prioritizing pending duration queue, priority classification, and retry/resolve controls.',
  },

  quick_overview: {
    intent: 'quick_overview',
    label: 'Compact Executive Overview',
    objective: 'Present essential high-signal KPIs, critical alerts, recent activity, and condensed volume metrics.',
    priority: 'medium',
    urgency: 'low',
    layout: 'compact_overview',
    entities: ['KPI', 'Alert:critical', 'Activity'],
    requiredActions: ['quick_scan', 'drill_down'],
    visibleSections: [
      'totalTransactions',
      'transactionSuccessRate',
      'revenueOverview',
      'failedTransactionsKpi',
      'recentAlerts',
      'transactionVolumeGraph',
      'recentActivities',
    ],
    secondarySections: ['systemHealth', 'pendingTransactionsKpi'],
    hiddenSections: [
      'geographicDistribution',
      'paymentMethodDistribution',
      'serverStatus',
      'performanceAnalytics',
      'riskIndicators',
      'recentTransactions',
    ],
    navigation: ['Essential KPIs', 'Critical Alerts', 'Recent Activity'],
    reasoning: 'Detected compact overview intent. Collapsing secondary diagnostics into a high-signal executive layout with minimal navigation.',
  },

  default_overview: {
    intent: 'default_overview',
    label: 'Full Operations Dashboard',
    objective: 'Display the full 20-widget enterprise operations monitoring workspace.',
    priority: 'medium',
    urgency: 'low',
    layout: 'default',
    entities: ['All'],
    requiredActions: ['monitor'],
    visibleSections: [],
    secondarySections: [],
    hiddenSections: [],
    navigation: [
      'Overview Dashboard',
      'AI Intent Command',
      'Adaptive Workspace',
      'Transactions',
      'Root Cause',
      'Event Timeline',
      'Resolution Centre',
      'Personalization',
    ],
    reasoning: 'Restored default 20-widget full operations dashboard.',
  },
};

export function analyzeIntentRuleBased(prompt = '') {
  const text = String(prompt || '').toLowerCase().trim();

  if (!text || /(reset|default|all widgets|full dashboard|show everything|return to dashboard)/i.test(text)) {
    return { ...INTENT_SCENARIOS.default_overview, engineSource: 'rule-based', confidence: 0.96 };
  }

  if (/(pending|stuck|awaiting|hold|queue|settle)/i.test(text)) {
    return { ...INTENT_SCENARIOS.resolve_pending_transactions, engineSource: 'rule-based', confidence: 0.94 };
  }

  if (/(compact|quick|summary|brief|minimal|executive|condensed)/i.test(text)) {
    return { ...INTENT_SCENARIOS.quick_overview, engineSource: 'rule-based', confidence: 0.93 };
  }

  if (/(revenue|sales|income|earnings|gmv|profit|billing|money|week)/i.test(text) && !/(fail|error|root cause|alert|pending)/i.test(text)) {
    return { ...INTENT_SCENARIOS.analyze_revenue_performance, engineSource: 'rule-based', confidence: 0.93 };
  }

  if (/(system health|alert|critical|server|latency|cpu|uptime|infrastructure|database status|outage)/i.test(text) && !/(payment failure|failed transaction)/i.test(text)) {
    return { ...INTENT_SCENARIOS.monitor_system_health, engineSource: 'rule-based', confidence: 0.94 };
  }

  if (/(root cause|why.*fail|cause of.*fail|diagnos|gateway error|api error)/i.test(text)) {
    return { ...INTENT_SCENARIOS.root_cause_payment_failures, engineSource: 'rule-based', confidence: 0.92 };
  }

  if (/(unusual|high failure|spike|anomaly|anomalies|surge)/i.test(text)) {
    return { ...INTENT_SCENARIOS.high_failure_anomaly, engineSource: 'rule-based', confidence: 0.91 };
  }

  if (/(fail|failed|error|declined|investigate|troubleshoot|broken|issue|problem)/i.test(text)) {
    return { ...INTENT_SCENARIOS.investigate_failed_transactions, engineSource: 'rule-based', confidence: 0.95 };
  }

  // Soft fallback based on partial words
  if (/(revenue|growth|region|method)/i.test(text)) {
    return { ...INTENT_SCENARIOS.analyze_revenue_performance, engineSource: 'rule-based', confidence: 0.78 };
  }
  if (/(health|status|monitor|perf)/i.test(text)) {
    return { ...INTENT_SCENARIOS.monitor_system_health, engineSource: 'rule-based', confidence: 0.78 };
  }

  return {
    ...INTENT_SCENARIOS.investigate_failed_transactions,
    intent: 'investigate_failed_transactions',
    label: `Adaptive Workspace: ${prompt.slice(0, 40)}`,
    engineSource: 'rule-based',
    confidence: 0.72,
    reasoning: `Mapped custom instruction "${prompt}" to operational investigation layout using fallback heuristic scoring.`,
  };
}
