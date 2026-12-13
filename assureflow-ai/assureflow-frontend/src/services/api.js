import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const fetchHealthStatus = async () => {
  const response = await api.get('/health');
  return response.data;
};

export const getAiSystems = async (query = '', riskCategory = '') => {
  const params = {};
  if (query && query.trim()) params.query = query.trim();
  if (riskCategory && riskCategory !== 'ALL') params.riskCategory = riskCategory;
  const response = await api.get('/ai-systems', { params });
  return response.data;
};

export const getAiSystemById = async (id) => {
  const response = await api.get(`/ai-systems/${id}`);
  return response.data;
};

export const createAiSystem = async (payload) => {
  const response = await api.post('/ai-systems', payload);
  return response.data;
};

export const updateAiSystem = async (id, payload) => {
  const response = await api.put(`/ai-systems/${id}`, payload);
  return response.data;
};

export const deleteAiSystem = async (id) => {
  await api.delete(`/ai-systems/${id}`);
};

export const getRiskAssessments = async () => {
  const response = await api.get('/risk-assessments');
  return response.data;
};

export const getRiskAssessmentById = async (id) => {
  const response = await api.get(`/risk-assessments/${id}`);
  return response.data;
};

export const getRiskAssessmentsByAiSystem = async (aiSystemId) => {
  const response = await api.get(`/risk-assessments/ai-system/${aiSystemId}`);
  return response.data;
};

export const createRiskAssessment = async (payload) => {
  const response = await api.post('/risk-assessments', payload);
  return response.data;
};

export const updateRiskAssessment = async (id, payload) => {
  const response = await api.put(`/risk-assessments/${id}`, payload);
  return response.data;
};

export const reviewRiskAssessment = async (id, payload) => {
  const response = await api.patch(`/risk-assessments/${id}/review`, payload);
  return response.data;
};

export const syncGitHubEvidence = async (payload) => {
  const response = await api.post('/audit-evidence/github/sync', payload, { timeout: 30000 });
  return response.data;
};

export const getAuditEvidence = async (filters = {}) => {
  const params = {};
  if (filters.evidenceType && filters.evidenceType !== 'ALL') params.evidenceType = filters.evidenceType;
  if (filters.repository && filters.repository.trim()) params.repository = filters.repository.trim();
  if (filters.status && filters.status !== 'ALL') params.status = filters.status;
  const response = await api.get('/audit-evidence', { params });
  return response.data;
};

export const getAuditEvidenceById = async (id) => {
  const response = await api.get(`/audit-evidence/${id}`);
  return response.data;
};

export const getAuditEvidenceSummary = async () => {
  const response = await api.get('/audit-evidence/summary');
  return response.data;
};

export const checkGitHubHealth = async () => {
  const response = await api.get('/audit-evidence/github/health');
  return response.data;
};

export const getRiskRegisterItems = async (filters = {}) => {
  const params = {};
  if (filters.query && filters.query.trim()) params.query = filters.query.trim();
  if (filters.severity && filters.severity !== 'ALL') params.severity = filters.severity;
  if (filters.status && filters.status !== 'ALL') params.status = filters.status;
  if (filters.riskCategory && filters.riskCategory !== 'ALL') params.riskCategory = filters.riskCategory;
  const response = await api.get('/risk-register', { params });
  return response.data;
};

export const getRiskRegisterItemById = async (id) => {
  const response = await api.get(`/risk-register/${id}`);
  return response.data;
};

export const createRiskRegisterItem = async (payload) => {
  const response = await api.post('/risk-register', payload);
  return response.data;
};

export const updateRiskRegisterItem = async (id, payload) => {
  const response = await api.put(`/risk-register/${id}`, payload);
  return response.data;
};

export const deleteRiskRegisterItem = async (id) => {
  await api.delete(`/risk-register/${id}`);
};

export const getPolicies = async () => {
  const response = await api.get('/policies');
  return response.data;
};

export const getPolicyById = async (id) => {
  const response = await api.get(`/policies/${id}`);
  return response.data;
};

export const uploadPolicy = async (formData) => {
  const response = await api.post('/policies/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 30000,
  });
  return response.data;
};

export const analyzePolicy = async (id) => {
  const response = await api.post(`/policies/${id}/analyze`, null, { timeout: 30000 });
  return response.data;
};

export const reviewPolicy = async (id, payload) => {
  const response = await api.patch(`/policies/${id}/review`, payload);
  return response.data;
};

export const getDashboardSummary = async () => {
  const response = await api.get('/dashboard/summary');
  return response.data;
};

export default api;
