import React from 'react';
import { motion } from 'framer-motion';
import {
  ActiveUsersWidget,
  FailedTransactionsKpiWidget,
  PendingTransactionsKpiWidget,
  RevenueOverviewWidget,
  RiskIndicatorsWidget,
  SuccessfulTransactionsWidget,
  TotalTransactionsWidget,
  TransactionSuccessRateWidget,
} from '../dashboard/KpiWidgets';
import {
  ApiResponseTimeWidget,
  ErrorDistributionWidget,
  FailureTrendsWidget,
  GeographicDistributionWidget,
  PaymentMethodDistributionWidget,
  PerformanceAnalyticsWidget,
  TransactionVolumeGraphWidget,
} from '../charts/AnalyticsCharts';
import {
  RecentActivitiesWidget,
  RecentAlertsWidget,
  ServerStatusWidget,
  SystemHealthWidget,
} from '../dashboard/OperationsWidgets';
import {
  FailedTransactionsTableWidget,
  PendingQueueWidget,
  RecentTransactionsWidget,
} from '../transactions/TransactionTableWidget';
import {
  CriticalAlertsPanelWidget,
  RelatedEventsTimelineWidget,
  ResolutionCentreWidget,
  RevenueDeepDiveWidget,
  RootCauseAnalysisWidget,
} from './SpecializedModules';

// Strictly validated frontend Component Registry mapping component IDs -> React components
export const WIDGET_COMPONENT_MAP = {
  totalTransactions: TotalTransactionsWidget,
  successfulTransactions: SuccessfulTransactionsWidget,
  failedTransactionsKpi: FailedTransactionsKpiWidget,
  pendingTransactionsKpi: PendingTransactionsKpiWidget,
  transactionSuccessRate: TransactionSuccessRateWidget,
  revenueOverview: RevenueOverviewWidget,
  transactionVolumeGraph: TransactionVolumeGraphWidget,
  failureTrends: FailureTrendsWidget,
  recentActivities: RecentActivitiesWidget,
  systemHealth: SystemHealthWidget,
  apiResponseTime: ApiResponseTimeWidget,
  activeUsers: ActiveUsersWidget,
  geographicDistribution: GeographicDistributionWidget,
  paymentMethodDistribution: PaymentMethodDistributionWidget,
  recentAlerts: RecentAlertsWidget,
  serverStatus: ServerStatusWidget,
  errorDistribution: ErrorDistributionWidget,
  performanceAnalytics: PerformanceAnalyticsWidget,
  riskIndicators: RiskIndicatorsWidget,
  recentTransactions: RecentTransactionsWidget,

  // Adaptive specialized modules
  failedTransactions: FailedTransactionsTableWidget,
  rootCause: RootCauseAnalysisWidget,
  relatedEvents: RelatedEventsTimelineWidget,
  resolution: ResolutionCentreWidget,
  pendingQueue: PendingQueueWidget,
  revenueDeepDive: RevenueDeepDiveWidget,
  criticalAlertsPanel: CriticalAlertsPanelWidget,
};

export const WidgetRenderer = React.forwardRef(function WidgetRenderer(
  { widget, isAdapted = false, density = 'comfortable' },
  ref
) {
  const Component = WIDGET_COMPONENT_MAP[widget.id];
  if (!Component) return null;

  const paddingClass =
    density === 'compact' ? 'p-3.5' : density === 'detailed' ? 'p-5 sm:p-6' : 'p-4 sm:p-5';

  return (
    <motion.div
      ref={ref}
      layout
      layoutId={`widget-${widget.id}`}
      initial={{ opacity: 0, scale: 0.96, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className={`${widget.spanClass || 'col-span-12 md:col-span-6'} ${
        widget.highlighted && isAdapted ? 'glass-card-highlight' : 'glass-card'
      } rounded-2xl ${paddingClass} relative group hover:border-violet-400/35 transition-colors`}
    >
      {isAdapted && (
        <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-white/[0.06] text-[10px]">
          <span className="uppercase tracking-wider font-semibold text-violet-300">
            {widget.category}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-400/25 font-mono">
            Relevance {widget.relevanceScore}%
          </span>
        </div>
      )}
      <Component />
    </motion.div>
  );
});
