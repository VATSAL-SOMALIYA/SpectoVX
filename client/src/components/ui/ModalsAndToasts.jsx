import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  FileText,
  Info,
  RefreshCw,
  ShieldAlert,
  X,
  XCircle,
} from 'lucide-react';
import { useWebMorph } from '../../context/WebMorphContext';
import { formatCurrency, formatRelativeTime, getStatusBadgeClasses } from '../../utils/formatters';

export function ToastContainer() {
  const { toasts } = useWebMorph();
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            className="pointer-events-auto glass-card-highlight rounded-xl px-4 py-3 flex items-start gap-3 text-sm shadow-2xl"
          >
            {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />}
            {toast.type === 'error' && <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />}
            {toast.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />}
            {toast.type === 'info' && <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />}
            <span className="text-slate-100 leading-snug">{toast.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function TransactionDetailModal() {
  const { selectedTxModal, setSelectedTxModal, retryTransaction, resolveTransaction } = useWebMorph();
  const [note, setNote] = useState('Verified and manually cleared via WebMorph Resolution');
  const [busy, setBusy] = useState(false);

  if (!selectedTxModal) return null;
  const tx = selectedTxModal;

  const handleRetry = async () => {
    setBusy(true);
    const res = await retryTransaction(tx.transactionId);
    setBusy(false);
    if (res?.data) setSelectedTxModal(res.data);
  };

  const handleResolve = async () => {
    setBusy(true);
    const res = await resolveTransaction(tx.transactionId, note);
    setBusy(false);
    if (res?.data) setSelectedTxModal(res.data);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card-highlight rounded-2xl max-w-lg w-full p-6 relative"
      >
        <button
          onClick={() => setSelectedTxModal(null)}
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <span className="text-lg font-display font-bold text-white">{tx.transactionId}</span>
          <span className={`text-xs px-2.5 py-0.5 rounded-full border capitalize ${getStatusBadgeClasses(tx.status)}`}>
            {tx.status}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm mb-5">
          <div className="bg-white/5 rounded-xl p-3">
            <div className="text-xs text-slate-400">Customer</div>
            <div className="font-medium text-white mt-0.5">{tx.customerName || tx.customerId}</div>
            <div className="text-xs text-slate-400">{tx.customerId}</div>
          </div>
          <div className="bg-white/5 rounded-xl p-3">
            <div className="text-xs text-slate-400">Amount & Method</div>
            <div className="font-semibold text-white mt-0.5">{formatCurrency(tx.amount)}</div>
            <div className="text-xs text-cyan-300">{tx.paymentMethod} via {tx.gateway}</div>
          </div>
          <div className="bg-white/5 rounded-xl p-3">
            <div className="text-xs text-slate-400">Region & Latency</div>
            <div className="font-medium text-white mt-0.5">{tx.region}</div>
            <div className="text-xs text-slate-400">{tx.latencyMs || 140} ms • {formatRelativeTime(tx.timestamp)}</div>
          </div>
          <div className="bg-white/5 rounded-xl p-3">
            <div className="text-xs text-slate-400">Retries & Risk</div>
            <div className="font-medium text-white mt-0.5">{tx.retryCount || 0} attempts</div>
            <div className="text-xs text-amber-300">Risk Score: {tx.riskScore || 12}/100</div>
          </div>
        </div>

        {tx.failureReason && (
          <div className="mb-4 rounded-xl bg-rose-500/10 border border-rose-500/25 p-3 text-sm text-rose-200">
            <div className="text-xs uppercase tracking-wider text-rose-400 font-semibold mb-0.5">
              Failure Diagnosis ({tx.failureCategory || 'Gateway'})
            </div>
            {tx.failureReason}
          </div>
        )}

        {(tx.status === 'failed' || tx.status === 'pending') && (
          <div className="space-y-3 border-t border-white/10 pt-4">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Resolution note..."
              className="w-full rounded-xl bg-midnight/80 border border-white/10 px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-400"
            />
            <div className="flex flex-wrap gap-2.5">
              <button
                disabled={busy}
                onClick={handleRetry}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white text-sm font-medium transition disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${busy ? 'animate-spin' : ''}`} />
                Retry Demo Payment
              </button>
              <button
                disabled={busy}
                onClick={handleResolve}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-200 text-sm font-medium transition disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                Mark Resolved
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

export function IncidentReportModal() {
  const { reportModal, setReportModal, addToast } = useWebMorph();
  if (!reportModal) return null;

  const copyReport = () => {
    navigator.clipboard?.writeText(JSON.stringify(reportModal, null, 2));
    addToast('Incident report JSON copied to clipboard.', 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card-highlight rounded-2xl max-w-2xl w-full p-6 relative max-h-[85vh] overflow-y-auto"
      >
        <button
          onClick={() => setReportModal(null)}
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-violet-500/20 text-violet-300">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-lg text-white">
              AI Incident Report • {reportModal.reportId}
            </h3>
            <p className="text-xs text-slate-400">Generated {new Date(reportModal.generatedAt).toLocaleString()}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          <div className="bg-white/5 rounded-xl p-3">
            <div className="text-xs text-slate-400">Failed TXNs</div>
            <div className="text-xl font-bold text-rose-400">{reportModal.summary.failedCount}</div>
          </div>
          <div className="bg-white/5 rounded-xl p-3">
            <div className="text-xs text-slate-400">Pending TXNs</div>
            <div className="text-xl font-bold text-amber-400">{reportModal.summary.pendingCount}</div>
          </div>
          <div className="bg-white/5 rounded-xl p-3">
            <div className="text-xs text-slate-400">Exposure</div>
            <div className="text-xl font-bold text-white">{formatCurrency(reportModal.summary.totalExposureUsd)}</div>
          </div>
          <div className="bg-white/5 rounded-xl p-3">
            <div className="text-xs text-slate-400">Top Gateway</div>
            <div className="text-lg font-bold text-cyan-300">{reportModal.summary.topImpactedGateway}</div>
          </div>
        </div>

        <div className="mb-4">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-violet-300 mb-2">
            Recommended Remediation Playbook
          </h4>
          <ul className="space-y-2">
            {reportModal.recommendedPlaybook.map((step, i) => (
              <li key={i} className="text-sm text-slate-200 bg-white/5 rounded-xl px-3.5 py-2.5 flex items-start gap-2.5">
                <span className="text-cyan-400 font-bold">{i + 1}.</span>
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            onClick={copyReport}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-sm text-white transition"
          >
            <Copy className="w-4 h-4" />
            Copy JSON Report
          </button>
          <button
            onClick={() => setReportModal(null)}
            className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-sm font-medium text-white transition"
          >
            Done
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export function ConfirmActionModal() {
  const { confirmDialog, setConfirmDialog } = useWebMorph();
  if (!confirmDialog) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card-highlight rounded-2xl max-w-md w-full p-6"
      >
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 rounded-xl bg-amber-500/20 text-amber-300">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <h3 className="font-display font-bold text-white text-lg">{confirmDialog.title}</h3>
        </div>
        <p className="text-sm text-slate-300 mb-5">{confirmDialog.message}</p>
        <div className="flex justify-end gap-2.5">
          <button
            onClick={() => setConfirmDialog(null)}
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-sm text-slate-300 transition"
          >
            Cancel
          </button>
          <button
            onClick={async () => {
              const fn = confirmDialog.onConfirm;
              setConfirmDialog(null);
              await fn?.();
            }}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-violet-600 hover:opacity-95 text-sm font-medium text-white transition"
          >
            {confirmDialog.confirmText || 'Confirm'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
