import api from './api'

// ─── Auth ─────────────────────────────────────────────
export const loginApi = (email, password) =>
  api.post('/api/v1/auth/login', new URLSearchParams({ username: email, password }))

export const registerApi = (data) =>
  api.post('/api/v1/auth/register', data)


// ─── Dashboard ────────────────────────────────────────
export const getDashboardStats = () =>
  api.get('/api/v1/dashboard/stats').then((r) => r.data)


// ─── Documents ────────────────────────────────────────
export const getDocuments = () =>
  api.get('/api/v1/documents').then((r) => r.data)

export const deleteDocument = (id) =>
  api.delete(`/api/v1/documents/${id}`)


// ─── Scan ─────────────────────────────────────────────
export const uploadScan = (formData) =>
  api.post('/api/v1/scan/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then((r) => r.data)

export const getScanStatus = (id) =>
  api.get(`/api/v1/scan/${id}/status`).then((r) => r.data)


// ─── Results ──────────────────────────────────────────
export const getResult = (id) =>
  api.get(`/api/v1/results/${id}`).then((r) => r.data)

export const listResults = () =>
  api.get('/api/v1/results/').then((r) => r.data)


// ─── Compare ──────────────────────────────────────────
export const compareDocuments = (docAId, docBId) =>
  api.post('/api/v1/compare/', { doc_a_id: docAId, doc_b_id: docBId }).then((r) => r.data)


// ─── AI Detect ────────────────────────────────────────
export const detectAI = (text) =>
  api.post('/api/v1/ai-detect/', { text }).then((r) => r.data)


// ─── Reports ──────────────────────────────────────────
export const downloadReport = (id) =>
  api.get(`/api/v1/reports/${id}/download`, { responseType: 'blob' })
