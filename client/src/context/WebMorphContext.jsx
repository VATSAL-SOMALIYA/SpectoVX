import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import {
  acknowledgeEventApi,
  adaptWorkspaceApi,
  escalateIncidentApi,
  fetchEvents,
  fetchFailureAnalytics,
  fetchOverviewAnalytics,
  fetchPendingTransactions,
  fetchPersonalizationApi,
  fetchRevenueAnalytics,
  fetchTransactions,
  generateIncidentReportApi,
  resetPersonalizationApi,
  resolveTransactionApi,
  retryTransactionApi,
  submitFeedbackApi,
} from '../services/api';
import { useDeviceContext } from '../hooks/useDeviceContext';

const WebMorphContext = createContext(null);

export const SAMPLE_PROMPTS = [
  "Investigate today's failed transactions.",
  'Analyze revenue performance this week.',
  'Show critical system alerts and system health.',
  'Find and resolve pending transactions.',
  'Give me a compact overview.',
  'Find the root cause of payment failures.',
];

export function WebMorphProvider({ children }) {
  const { device, viewportWidth } = useDeviceContext();
  const [range, setRange] = useState('today');
  const [density, setDensity] = useState('comfortable');
  const [loadingData, setLoadingData] = useState(true);
  const [isAdapting, setIsAdapting] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);

  const [overview, setOverview] = useState(null);
  const [revenueData, setRevenueData] = useState(null);
  const [failureData, setFailureData] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [pendingTransactions, setPendingTransactions] = useState([]);
  const [events, setEvents] = useState([]);
  const [personalization, setPersonalization] = useState(null);

  const [activePrompt, setActivePrompt] = useState('');
  const [workspace, setWorkspace] = useState(null);
  const [workspaceHistory, setWorkspaceHistory] = useState([]);
  const [feedbackGivenForIntent, setFeedbackGivenForIntent] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [selectedTxModal, setSelectedTxModal] = useState(null);
  const [reportModal, setReportModal] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);

  const commandInputRef = useRef(null);

  const addToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const loadAllOperationalData = useCallback(async (activeRange = range) => {
    try {
      const [ov, rev, fail, txRes, pendRes, evtRes, persRes] = await Promise.all([
        fetchOverviewAnalytics(activeRange),
        fetchRevenueAnalytics(activeRange === 'today' ? '7d' : activeRange),
        fetchFailureAnalytics(activeRange),
        fetchTransactions({ range: activeRange, limit: 120 }),
        fetchPendingTransactions({ range: '7d' }),
        fetchEvents({ range: '7d', limit: 35 }),
        fetchPersonalizationApi(),
      ]);

      setOverview(ov);
      setRevenueData(rev);
      setFailureData(fail);
      setTransactions(txRes.data || []);
      setPendingTransactions(pendRes.data || []);
      setEvents(evtRes.data || []);
      setPersonalization(persRes.data);

      // Apply persisted density preference on first load if no custom density set
      if (persRes?.data?.preferences?.preferredDensity) {
        setDensity((prev) => prev || persRes.data.preferences.preferredDensity);
      }
    } catch (err) {
      console.error('Failed loading operational data:', err);
      addToast('Unable to reach backend API. Check server connection.', 'error');
    } finally {
      setLoadingData(false);
    }
  }, [range, addToast]);

  // Initial load + initialize default workspace config from backend adaptation engine
  useEffect(() => {
    loadAllOperationalData(range);
  }, [range]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    async function initWorkspace() {
      try {
        const res = await adaptWorkspaceApi({
          prompt: '',
          skipHistory: true,
          screenContext: { device, viewportWidth, density },
        });
        setWorkspace(res.workspace);
        if (res.workspace?.density) {
          setDensity(res.workspace.density);
        }
      } catch (err) {
        console.error('Failed initializing default workspace:', err);
      }
    }
    initWorkspace();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Recompute responsive grid spans when device/viewport or density changes while keeping active intent
  useEffect(() => {
    if (!workspace) return;
    let cancelled = false;
    async function syncLayoutToViewport() {
      try {
        const res = await adaptWorkspaceApi({
          prompt: activePrompt || (workspace.isAdapted ? workspace.label : ''),
          skipHistory: true,
          overrideDensity: density,
          screenContext: { device, viewportWidth, density },
        });
        if (!cancelled) {
          setWorkspace(res.workspace);
        }
      } catch {
        // silent viewport sync
      }
    }
    syncLayoutToViewport();
    return () => {
      cancelled = true;
    };
  }, [device, density]); // eslint-disable-line react-hooks/exhaustive-deps

  // Socket.IO live real-time updates
  useEffect(() => {
    const socket = io('/', { transports: ['websocket', 'polling'] });

    socket.on('connect', () => setSocketConnected(true));
    socket.on('disconnect', () => setSocketConnected(false));

    socket.on('transaction:created', (tx) => {
      setTransactions((prev) => [tx, ...prev.slice(0, 119)]);
      if (tx.status === 'pending') {
        setPendingTransactions((prev) => [tx, ...prev]);
      }
      // Refresh overview counters smoothly
      fetchOverviewAnalytics(range).then(setOverview).catch(() => {});
      if (tx.status === 'failed') {
        fetchFailureAnalytics(range).then(setFailureData).catch(() => {});
      }
    });

    socket.on('transaction:updated', (tx) => {
      setTransactions((prev) => prev.map((item) => (item.transactionId === tx.transactionId ? tx : item)));
      setPendingTransactions((prev) =>
        tx.status === 'pending'
          ? prev.map((item) => (item.transactionId === tx.transactionId ? tx : item))
          : prev.filter((item) => item.transactionId !== tx.transactionId)
      );
      fetchOverviewAnalytics(range).then(setOverview).catch(() => {});
      fetchFailureAnalytics(range).then(setFailureData).catch(() => {});
    });

    socket.on('event:created', (evt) => {
      setEvents((prev) => [evt, ...prev.slice(0, 39)]);
    });

    socket.on('event:updated', (evt) => {
      setEvents((prev) => prev.map((item) => (item.eventId === evt.eventId ? evt : item)));
    });

    return () => socket.disconnect();
  }, [range]);

  // Global keyboard shortcut Cmd/Ctrl + K to focus AI Command Input
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        commandInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const submitIntent = useCallback(
    async (promptText) => {
      const trimmed = (promptText || '').trim();
      if (!trimmed) return null;

      setIsAdapting(true);
      setFeedbackGivenForIntent(false);

      try {
        // Brief intentional scan pulse for visual feedback while API resolves
        const [res] = await Promise.all([
          adaptWorkspaceApi({
            prompt: trimmed,
            overrideDensity: null,
            screenContext: { device, viewportWidth, density },
          }),
          new Promise((r) => setTimeout(r, 650)),
        ]);

        if (workspace) {
          setWorkspaceHistory((prev) => [
            ...prev.slice(-6),
            { workspace, prompt: activePrompt },
          ]);
        }

        setActivePrompt(trimmed);
        setWorkspace(res.workspace);
        if (res.workspace?.density) {
          setDensity(res.workspace.density);
        }

        const persRes = await fetchPersonalizationApi();
        setPersonalization(persRes.data);

        addToast(
          `Workspace morphed: ${res.workspace.label} (${res.workspace.engineSource})`,
          'success'
        );
        return res.workspace;
      } catch (err) {
        addToast(`Intent adaptation failed: ${err.message}`, 'error');
        return null;
      } finally {
        setIsAdapting(false);
      }
    },
    [workspace, activePrompt, device, viewportWidth, density, addToast]
  );

  const undoAdaptation = useCallback(() => {
    if (workspaceHistory.length === 0) return;
    const previous = workspaceHistory[workspaceHistory.length - 1];
    setWorkspaceHistory((prev) => prev.slice(0, -1));
    setWorkspace(previous.workspace);
    setActivePrompt(previous.prompt);
    setFeedbackGivenForIntent(false);
    addToast('Reverted to previous workspace configuration.', 'info');
  }, [workspaceHistory, addToast]);

  const returnToDashboard = useCallback(async () => {
    setIsAdapting(true);
    try {
      const res = await adaptWorkspaceApi({
        prompt: 'Show default overview',
        skipHistory: true,
        overrideDensity: density,
        screenContext: { device, viewportWidth, density },
      });
      if (workspace?.isAdapted) {
        setWorkspaceHistory((prev) => [...prev.slice(-6), { workspace, prompt: activePrompt }]);
      }
      setActivePrompt('');
      setWorkspace(res.workspace);
      setFeedbackGivenForIntent(false);
      addToast('Returned to full 20-widget Operations Dashboard.', 'info');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setIsAdapting(false);
    }
  }, [workspace, activePrompt, device, viewportWidth, density, addToast]);

  const handleFeedback = useCallback(
    async (ratingType) => {
      if (!workspace) return;
      try {
        const res = await submitFeedbackApi({
          intent: workspace.intent,
          prompt: activePrompt,
          ratingType,
          activeComponents: workspace.visibleSections || [],
          screenContext: { device, viewportWidth, density },
        });
        setFeedbackGivenForIntent(true);
        if (res.workspace) {
          setWorkspace(res.workspace);
          if (res.workspace.density) setDensity(res.workspace.density);
        }
        const persRes = await fetchPersonalizationApi();
        setPersonalization(persRes.data);
        addToast(res.message, 'success');
      } catch (err) {
        addToast(`Feedback error: ${err.message}`, 'error');
      }
    },
    [workspace, activePrompt, device, viewportWidth, density, addToast]
  );

  const retryTransaction = useCallback(
    async (transactionId) => {
      try {
        const res = await retryTransactionApi(transactionId);
        addToast(res.message, res.recovered ? 'success' : 'warning');
        await loadAllOperationalData(range);
        return res;
      } catch (err) {
        addToast(`Retry failed: ${err.message}`, 'error');
      }
    },
    [range, loadAllOperationalData, addToast]
  );

  const resolveTransaction = useCallback(
    async (transactionId, note) => {
      try {
        const res = await resolveTransactionApi(transactionId, note);
        addToast(res.message, 'success');
        await loadAllOperationalData(range);
        return res;
      } catch (err) {
        addToast(`Resolution failed: ${err.message}`, 'error');
      }
    },
    [range, loadAllOperationalData, addToast]
  );

  const acknowledgeEvent = useCallback(
    async (eventId) => {
      try {
        await acknowledgeEventApi(eventId);
        setEvents((prev) =>
          prev.map((e) => (e.eventId === eventId ? { ...e, acknowledged: true } : e))
        );
        addToast(`Alert ${eventId} acknowledged.`, 'info');
      } catch (err) {
        addToast(err.message, 'error');
      }
    },
    [addToast]
  );

  const escalateIncident = useCallback(
    async (payload) => {
      try {
        const res = await escalateIncidentApi(payload);
        addToast(res.message, 'warning');
        await loadAllOperationalData(range);
        return res;
      } catch (err) {
        addToast(err.message, 'error');
      }
    },
    [range, loadAllOperationalData, addToast]
  );

  const generateIncidentReport = useCallback(async () => {
    try {
      const res = await generateIncidentReportApi({ intent: workspace?.intent || 'overview' });
      setReportModal(res.report);
      addToast(`Incident Report ${res.report.reportId} generated.`, 'success');
      return res.report;
    } catch (err) {
      addToast(err.message, 'error');
    }
  }, [workspace, addToast]);

  const handleResetPersonalization = useCallback(async () => {
    try {
      const res = await resetPersonalizationApi();
      setPersonalization(res.data);
      setDensity('comfortable');
      addToast('Personalization history & learned weights cleared.', 'info');
    } catch (err) {
      addToast(err.message, 'error');
    }
  }, [addToast]);

  return (
    <WebMorphContext.Provider
      value={{
        device,
        viewportWidth,
        range,
        setRange,
        density,
        setDensity,
        loadingData,
        isAdapting,
        socketConnected,
        overview,
        revenueData,
        failureData,
        transactions,
        pendingTransactions,
        events,
        personalization,
        activePrompt,
        workspace,
        canUndo: workspaceHistory.length > 0,
        feedbackGivenForIntent,
        toasts,
        commandInputRef,
        selectedTxModal,
        setSelectedTxModal,
        reportModal,
        setReportModal,
        confirmDialog,
        setConfirmDialog,
        addToast,
        submitIntent,
        undoAdaptation,
        returnToDashboard,
        handleFeedback,
        retryTransaction,
        resolveTransaction,
        acknowledgeEvent,
        escalateIncident,
        generateIncidentReport,
        handleResetPersonalization,
        refreshData: () => loadAllOperationalData(range),
      }}
    >
      {children}
    </WebMorphContext.Provider>
  );
}

export function useWebMorph() {
  const ctx = useContext(WebMorphContext);
  if (!ctx) throw new Error('useWebMorph must be used within WebMorphProvider');
  return ctx;
}
