import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  FailedTransactionsTableWidget,
  PendingQueueWidget,
  RecentTransactionsWidget,
} from '../components/transactions/TransactionTableWidget';
import {
  FailedTransactionsKpiWidget,
  PendingTransactionsKpiWidget,
  SuccessfulTransactionsWidget,
  TotalTransactionsWidget,
} from '../components/dashboard/KpiWidgets';

export function TransactionsPage() {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('filter') || 'all';
  const [tab, setTab] = useState(initialTab);

  useEffect(() => {
    const f = searchParams.get('filter');
    if (f) setTab(f);
  }, [searchParams]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 sm:col-span-6 xl:col-span-3 glass-card rounded-2xl p-4">
          <TotalTransactionsWidget />
        </div>
        <div className="col-span-12 sm:col-span-6 xl:col-span-3 glass-card rounded-2xl p-4">
          <SuccessfulTransactionsWidget />
        </div>
        <div className="col-span-12 sm:col-span-6 xl:col-span-3 glass-card rounded-2xl p-4">
          <FailedTransactionsKpiWidget />
        </div>
        <div className="col-span-12 sm:col-span-6 xl:col-span-3 glass-card rounded-2xl p-4">
          <PendingTransactionsKpiWidget />
        </div>
      </div>

      <div className="flex items-center gap-2">
        {[
          { id: 'all', label: 'All Transactions' },
          { id: 'failed', label: 'Failed Only' },
          { id: 'pending', label: 'Pending Queue' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
              tab === t.id
                ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow'
                : 'bg-white/[0.04] border border-white/10 text-slate-300 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="glass-card rounded-2xl p-5">
        {tab === 'failed' ? (
          <FailedTransactionsTableWidget />
        ) : tab === 'pending' ? (
          <PendingQueueWidget />
        ) : (
          <RecentTransactionsWidget />
        )}
      </div>
    </div>
  );
}
