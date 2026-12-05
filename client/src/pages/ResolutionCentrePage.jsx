import React from 'react';
import { ResolutionCentreWidget, RelatedEventsTimelineWidget } from '../components/adaptive/SpecializedModules';
import { FailedTransactionsTableWidget, PendingQueueWidget } from '../components/transactions/TransactionTableWidget';

export function ResolutionCentrePage() {
  return (
    <div className="grid grid-cols-12 gap-4">
      <div className="col-span-12 xl:col-span-6 glass-card-highlight rounded-2xl p-5">
        <ResolutionCentreWidget />
      </div>
      <div className="col-span-12 xl:col-span-6 glass-card rounded-2xl p-5">
        <RelatedEventsTimelineWidget />
      </div>
      <div className="col-span-12 glass-card rounded-2xl p-5">
        <FailedTransactionsTableWidget />
      </div>
      <div className="col-span-12 glass-card rounded-2xl p-5">
        <PendingQueueWidget />
      </div>
    </div>
  );
}
