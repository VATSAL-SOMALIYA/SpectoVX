import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 12000,
  headers: { 'Content-Type': 'application/json' },
});

export const fetchHealth = () => api.get('/health').then((r) => r.data);
export const fetchOverviewAnalytics = (range = 'today') =>
  api.get('/analytics/overview', { params: { range } }).then((r) => r.data);
export const fetchRevenueAnalytics = (range = '7d') =>
  api.get('/analytics/revenue', { params: { range } }).then((r) => r.data);
export const fetchFailureAnalytics = (range = 'today') =>
  api.get('/analytics/failures', { params: { range } }).then((r) => r.data);

export const fetchTransactions = (params = {}) =>
  api.get('/transactions', { params }).then((r) => r.data);
export const fetchFailedTransactions = (params = {}) =>
  api.get('/transactions/failed', { params }).then((r) => r.data);
export const fetchPendingTransactions = (params = {}) =>
  api.get('/transactions/pending', { params }).then((r) => r.data);

export const retryTransactionApi = (id) =>
  api.post(`/transactions/${id}/retry`).then((r) => r.data);
export const resolveTransactionApi = (id, resolutionNote) =>
  api.patch(`/transactions/${id}/resolve`, { resolutionNote }).then((r) => r.data);

export const fetchEvents = (params = {}) =>
  api.get('/events', { params }).then((r) => r.data);
export const acknowledgeEventApi = (id) =>
  api.patch(`/events/${id}/acknowledge`).then((r) => r.data);
export const escalateIncidentApi = (payload) =>
  api.post('/events/escalate', payload).then((r) => r.data);
export const generateIncidentReportApi = (payload) =>
  api.post('/events/report', payload).then((r) => r.data);

export const analyzeIntentApi = (prompt) =>
  api.post('/intent/analyze', { prompt }).then((r) => r.data);
export const adaptWorkspaceApi = (payload) =>
  api.post('/workspace/adapt', payload).then((r) => r.data);
export const submitFeedbackApi = (payload) =>
  api.post('/feedback', payload).then((r) => r.data);
export const fetchPersonalizationApi = (sessionId = 'default-demo-user') =>
  api.get('/personalization', { params: { sessionId } }).then((r) => r.data);
export const resetPersonalizationApi = (sessionId = 'default-demo-user') =>
  api.post('/personalization/reset', { sessionId }).then((r) => r.data);

export default api;
