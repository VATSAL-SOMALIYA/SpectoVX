import React from 'react';
import { RootCauseAnalysisWidget } from '../components/adaptive/SpecializedModules';
import { ErrorDistributionWidget, FailureTrendsWidget } from '../components/charts/AnalyticsCharts';
import { FailedTransactionsTableWidget } from '../components/transactions/TransactionTableWidget';

export function RootCausePage() {
  return (
    <div className="grid grid-cols-12 gap-4">
      <div className="col-span-12 xl:col-span-7 glass-card-highlight rounded-2xl p-5">
        <RootCauseAnalysisWidget />
      </div>
      <div className="col-span-12 xl:col-span-5 space-y-4">
        <div className="glass-card rounded-2xl p-5">
          <ErrorDistributionWidget />
        </div>
        <div className="glass-card rounded-2xl p-5">
          <FailureTrendsWidget />
        </div>
      </div>
      <div className="col-span-12 glass-card rounded-2xl p-5">
        <FailedTransactionsTableWidget />
      </div>
    </div>
  );
}
