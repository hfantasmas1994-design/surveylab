import axios from 'axios';

const API_URL = '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthRoute = error.config?.url?.startsWith('/auth/');
    if (error.response?.status === 401 && !isAuthRoute) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/password', data),
  // OAuth
  googleAuth: (data) => api.post('/auth/google', data),
  githubAuth: (data) => api.post('/auth/github', data)
};

// Surveys API
export const surveysAPI = {
  list: (params) => api.get('/surveys', { params }),
  get: (id) => api.get(`/surveys/${id}`),
  create: (data) => api.post('/surveys', data),
  update: (id, data) => api.put(`/surveys/${id}`, data),
  delete: (id) => api.delete(`/surveys/${id}`),
  publish: (id, data) => api.post(`/surveys/${id}/publish`, data),
  close: (id) => api.post(`/surveys/${id}/close`),
  reopen: (id, data) => api.post(`/surveys/${id}/reopen`, data),
  duplicate: (id) => api.post(`/surveys/${id}/duplicate`),
  regenerateToken: (id) => api.post(`/surveys/${id}/regenerate-token`)
};

// Design API
export const designAPI = {
  get: (id) => api.get(`/surveys/${id}/design`),
  update: (id, data) => api.put(`/surveys/${id}/design`, data),
  addSection: (id, data) => api.post(`/surveys/${id}/sections`, data),
  updateSection: (id, sectionId, data) => api.put(`/surveys/${id}/sections/${sectionId}`, data),
  deleteSection: (id, sectionId) => api.delete(`/surveys/${id}/sections/${sectionId}`),
  addQuestion: (id, sectionId, data) => api.post(`/surveys/${id}/sections/${sectionId}/questions`, data),
  updateQuestion: (id, questionId, data) => api.put(`/surveys/${id}/questions/${questionId}`, data),
  deleteQuestion: (id, questionId) => api.delete(`/surveys/${id}/questions/${questionId}`)
};

// Public API
export const publicAPI = {
  getSurvey: (token) => api.get(`/public/surveys/${token}`),
  submitResponse: (token, data) => api.post(`/public/surveys/${token}/respond`, data)
};

// Analysis API
export const analysisAPI = {
  runReliability: (surveyId, data) => api.post(`/analysis/surveys/${surveyId}/reliability`, data),
  getAnalyses: (surveyId) => api.get(`/analysis/surveys/${surveyId}/analyses`),
  getAnalysis: (surveyId, analysisId) => api.get(`/analysis/surveys/${surveyId}/analyses/${analysisId}`),
  deleteAnalysis: (surveyId, analysisId) => api.delete(`/analysis/surveys/${surveyId}/analyses/${analysisId}`),
  getCorrelationMatrix: (surveyId, data) => api.post(`/analysis/surveys/${surveyId}/correlation-matrix`, data),
  calculateSampleSize: (data) => api.post('/analysis/sample-size', data)
};

// Export API
export const exportAPI = {
  getCSV: (surveyId) => api.get(`/export/surveys/${surveyId}/responses/csv`, { responseType: 'blob' }),
  getXLSX: (surveyId) => api.get(`/export/surveys/${surveyId}/responses/xlsx`, { responseType: 'blob' }),
  getSPSS: (surveyId) => api.get(`/export/surveys/${surveyId}/responses/spss`),
  getQR: (surveyId) => api.get(`/export/surveys/${surveyId}/qr`),
  getFichaTecnica: (surveyId) => api.get(`/export/surveys/${surveyId}/ficha-tecnica`, { responseType: 'blob' })
};

// Admin API
export const adminAPI = {
  getUsers: (params) => api.get('/admin/users', { params }),
  getUserDetail: (id) => api.get(`/admin/users/${id}`),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getStats: () => api.get('/admin/stats'),
  getUsage: () => api.get('/admin/usage'),
  getInstitutions: () => api.get('/admin/institutions')
};

export default api;
