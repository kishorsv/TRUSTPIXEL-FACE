import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/store/auth';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
  withCredentials: true,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const { accessToken } = useAuthStore.getState();
    if (accessToken && config.headers) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for token refresh
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        await useAuthStore.getState().refreshSession();
        const { accessToken } = useAuthStore.getState();
        if (accessToken && originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        }
        return api(originalRequest);
      } catch {
        useAuthStore.getState().signOut();
        window.location.href = '/login';
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  }
);

// API endpoints
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (email: string, password: string, full_name?: string) =>
    api.post('/auth/register', { email, password, full_name }),
  logout: (refresh_token: string) =>
    api.post('/auth/logout', { refresh_token }),
  me: () => api.get('/auth/me'),
  refresh: (refresh_token: string) =>
    api.post('/auth/refresh', { refresh_token }),
};

export const investigationsApi = {
  list: (params?: { page?: number; limit?: number; status?: string }) =>
    api.get('/investigations', { params }),
  create: (data: { title: string; description?: string }) =>
    api.post('/investigations', data),
  get: (id: string) => api.get(`/investigations/${id}`),
  delete: (id: string) => api.delete(`/investigations/${id}`),
  getEvidence: (id: string) => api.get(`/investigations/${id}/evidence`),
  getReport: (id: string) => api.get(`/investigations/${id}/report`),
};

export const mediaApi = {
  upload: (file: File, investigationId: string, onProgress?: (progress: number) => void) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('investigation_id', investigationId);
    return api.post('/media/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total && onProgress) {
          onProgress(Math.round((progressEvent.loaded * 100) / progressEvent.total));
        }
      },
    });
  },
  get: (id: string) => api.get(`/media/${id}`),
  preview: (id: string) => api.get(`/media/${id}/preview`, { responseType: 'blob' }),
  hash: (id: string) => api.get(`/media/${id}/hash`),
  delete: (id: string) => api.delete(`/media/${id}`),
};

export const analysisApi = {
  start: (mediaId: string, options?: Record<string, unknown>) =>
    api.post(`/analysis/${mediaId}/start`, options),
  status: (jobId: string) => api.get(`/analysis/${jobId}`),
  results: (jobId: string) => api.get(`/analysis/${jobId}/results`),
  timeline: (jobId: string) => api.get(`/analysis/${jobId}/timeline`),
  retry: (jobId: string) => api.post(`/analysis/${jobId}/retry`),
};

export const provenanceApi = {
  verify: (mediaId: string) => api.post(`/provenance/verify/${mediaId}`),
};

export const fusionApi = {
  aggregate: (investigationId: string) =>
    api.post(`/fusion/${investigationId}`),
};

export const reportsApi = {
  generate: (investigationId: string) =>
    api.post(`/reports/${investigationId}/generate`),
  download: (reportId: string) =>
    api.get(`/reports/${reportId}/download`, { responseType: 'blob' }),
};

export const assistantApi = {
  ask: (question: string, investigationId?: string) =>
    api.post('/assistant/ask', { question, investigation_id: investigationId }),
};

export const healthApi = {
  check: () => api.get('/health'),
};

export default api;