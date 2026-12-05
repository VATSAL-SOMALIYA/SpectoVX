import React, { useMemo, useState } from 'react';
import { CheckCircle2, Clock, RefreshCw, Search, ShieldAlert, XCircle } from 'lucide-react';
import { useWebMorph } from '../../context/WebMorphContext';
import { formatCurrency, formatRelativeTime, getStatusBadgeClasses } from '../../utils/formatters';

function BaseTransactionTable({
  title,
  subtitle,
  rows,
  mode = 'all',
  emptyLabel = 'No matching transactions found.',
}) {
  const { retryTransaction, resolveTransaction, setSelectedTxModal, setConfirmDialog } = useWebMorph();
  const [search, setSearch] = useState('');
  const [gatewayFilter, setGatewayFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [busyId, setBusyId] = useState(null);

  const filtered = useMemo(() => {
    return rows.filter((tx) => {
      if (gatewayFilter !== 'all' && tx.gateway !== gatewayFilter) return false;
      if (mode === 'all' && statusFilter !== 'all' && tx.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          tx.transactionId?.toLowerCase().includes(q) ||
          tx.customerId?.toLowerCase().includes(q) ||
          tx.customerName?.toLowerCase().includes(q) ||
          tx.failureReason?.toLowerCase().includes(q) ||
          tx.paymentMethod?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [rows, gatewayFilter, statusFilter, search, mode]);

  const handleRetry = async (e, txId) => {
    e.stopPropagation();
    setBusyId(txId);
    await retryTransaction(txId);
    setBusyId(null);
  };

  const handleResolve = (e, tx) => {
    e.stopPropagation();
    setConfirmDialog({
      title: `Mark ${tx.transactionId} as Resolved?`,
      message: `This will mark the ${formatCurrency(tx.amount)} ${tx.paymentMethod} transaction for ${tx.customerId} as resolved in the demo ledger.`,
      confirmText: 'Mark Resolved',
      onConfirm: async () => {
        setBusyId(tx.transactionId);
        await resolveTransaction(tx.transactionId, 'Resolved via interactive transaction table');
        setBusyId(null);
      },
    });
  };

  return (
    <div className="h-full flex flex-col space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <h3 className="text-sm sm:text-base font-display font-bold text-white flex items-center gap-2">
            {mode === 'failed' && <XCircle className="w-4 h-4 text-rose-400" />}
            {mode === 'pending' && <Clock className="w-4 h-4 text-amber-400" />}
            {title}
            <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-slate-300 font-normal">
              {filtered.length}
            </span>
          </h3>
          <p className="text-xs text-slate-400">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, customer, reason..."
              className="pl-8 pr-3 py-1.5 rounded-xl bg-midnight/80 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 w-48"
            />
          </div>
          <select
            value={gatewayFilter}
            onChange={(e) => setGatewayFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-midnight/80 border border-white/10 text-xs text-slate-200 focus:outline-none"
          >
            <option value="all">All Gateways</option>
            <option value="Stripe">Stripe</option>
            <option value="Adyen">Adyen</option>
            <option value="PayPal">PayPal</option>
            <option value="Checkout.com">Checkout.com</option>
            <option value="Razorpay">Razorpay</option>
          </select>
          {mode === 'all' && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl bg-midnight/80 border border-white/10 text-xs text-slate-200 focus:outline-none"
            >
              <option value="all">All Status</option>
              <option value="success">Success</option>
              <option value="failed">Failed</option>
              <option value="pending">Pending</option>
              <option value="resolved">Resolved</option>
            </select>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl bg-white/[0.03] border border-white/10 p-8 text-center text-sm text-slate-400">
          {emptyLabel}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/[0.07] bg-midnight/40">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/[0.04] text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-2.5 px-3">Transaction ID</th>
                <th className="py-2.5 px-3">Customer</th>
                <th className="py-2.5 px-3">Method / Gateway</th>
                <th className="py-2.5 px-3">Amount</th>
                <th className="py-2.5 px-3">
                  {mode === 'pending' ? 'Pending Wait & Priority' : mode === 'failed' ? 'Failure Reason' : 'Status / Reason'}
                </th>
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {filtered.slice(0, 14).map((tx) => (
                <tr
                  key={tx.transactionId}
                  onClick={() => setSelectedTxModal(tx)}
                  className="hover:bg-violet-500/10 transition cursor-pointer"
                >
                  <td className="py-2.5 px-3 font-mono font-semibold text-cyan-300">{tx.transactionId}</td>
                  <td className="py-2.5 px-3">
                    <div className="text-slate-100 font-medium">{tx.customerId}</div>
                    <div className="text-[11px] text-slate-400">{tx.customerName}</div>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="text-slate-200">{tx.paymentMethod}</div>
                    <div className="text-[11px] text-slate-400">{tx.gateway}</div>
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-white">{formatCurrency(tx.amount)}</td>
                  <td className="py-2.5 px-3">
                    {mode === 'pending' ? (
                      <div className="flex items-center gap-2">
                        <span className="text-amber-300 font-medium">{tx.pendingDurationMinutes || 35}m wait</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] uppercase border ${
                            tx.priority === 'critical'
                              ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                              : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                          }`}
                        >
                          {tx.priority}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-full border capitalize text-[10px] ${getStatusBadgeClasses(tx.status)}`}>
                          {tx.status}
                        </span>
                        {tx.failureReason && (
                          <span className="text-rose-200 truncate max-w-[190px]" title={tx.failureReason}>
                            {tx.failureReason}
                          </span>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-slate-400 whitespace-nowrap">
                    {formatRelativeTime(tx.timestamp)}
                  </td>
                  <td className="py-2.5 px-3 text-right whitespace-nowrap">
                    {(tx.status === 'failed' || tx.status === 'pending') ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={(e) => handleRetry(e, tx.transactionId)}
                          disabled={busyId === tx.transactionId}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-violet-600/30 hover:bg-violet-600/50 border border-violet-400/30 text-violet-100 transition disabled:opacity-50"
                        >
                          <RefreshCw className={`w-3 h-3 ${busyId === tx.transactionId ? 'animate-spin' : ''}`} />
                          Retry
                        </button>
                        <button
                          onClick={(e) => handleResolve(e, tx)}
                          disabled={busyId === tx.transactionId}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/30 text-emerald-200 transition disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          Resolve
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                        <ShieldAlert className="w-3 h-3" /> Inspect
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function RecentTransactionsWidget() {
  const { transactions } = useWebMorph();
  return (
    <BaseTransactionTable
      title="Recent Transactions"
      subtitle="Click any transaction to inspect telemetry, retry, or mark resolved"
      rows={transactions}
      mode="all"
    />
  );
}

export function FailedTransactionsTableWidget() {
  const { transactions } = useWebMorph();
  const failed = useMemo(() => transactions.filter((t) => t.status === 'failed'), [transactions]);
  return (
    <BaseTransactionTable
      title="Failed Transactions Investigation"
      subtitle="Live failed payment stream prioritized with gateway reason & recovery controls"
      rows={failed}
      mode="failed"
      emptyLabel="All failed transactions in this window have been recovered or resolved!"
    />
  );
}

export function PendingQueueWidget() {
  const { pendingTransactions } = useWebMorph();
  return (
    <BaseTransactionTable
      title="Pending Transactions Queue"
      subtitle="Sorted by longest pending duration and SLA priority classification"
      rows={pendingTransactions}
      mode="pending"
      emptyLabel="No pending transactions awaiting settlement."
    />
  );
}
