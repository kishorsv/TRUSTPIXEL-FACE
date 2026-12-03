import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { clearTokens, getAccessToken, getRefreshToken, saveTokens } from './auth-storage';
import type {
  AnalysisStatus,
  EvidenceListResponse,
  FusionResponse,
  Investigation,
  InvestigationDetail,
  InvestigationList,
  MediaAsset,
  MediaUploadResponse,
  Report,
  ReportDownload,
  TokenResponse,
  User,
} from './types';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api/v1';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30_000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<{ detail?: string }>) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    if (error.response?.status === 401 && original && !original._retry && !original.url?.includes('/auth/')) {
      original._retry = true;
      const refresh = getRefreshToken();
      if (refresh) {
        try {
          const { data } = await axios.post<TokenResponse>(`${API_BASE_URL}/auth/refresh`, { refresh_token: refresh });
          saveTokens(data.access_token, data.refresh_token);
          original.headers.Authorization = `Bearer ${data.access_token}`;
          return api(original);
        } catch {
          clearTokens();
        }
      }
    }
    const message = error.response?.data?.detail || error.message || 'The investigation service could not be reached.';
    return Promise.reject(new ApiError(message, error.response?.status || 0));
  },
);

export const authApi = {
  login: async (email: string, password: string) =>
    (await api.post<TokenResponse>('/auth/login', { email, password })).data,
  register: async (email: string, password: string, fullName: string) =>
    (await api.post<TokenResponse>('/auth/register', { email, password, full_name: fullName })).data,
  me: async () => (await api.get<User>('/auth/me')).data,
  logout: async (refreshToken: string) => (await api.post('/auth/logout', { refresh_token: refreshToken })).data,
};

export const investigationsApi = {
  list: async (params?: { page?: number; limit?: number; status?: string }) =>
    (await api.get<InvestigationList>('/investigations', { params })).data,
  create: async (input: { title: string; description?: string }) =>
    (await api.post<Investigation>('/investigations', input)).data,
  get: async (id: string) => (await api.get<InvestigationDetail>(`/investigations/${id}`)).data,
  remove: async (id: string) => api.delete(`/investigations/${id}`),
  evidence: async (id: string) => (await api.get<EvidenceListResponse>(`/investigations/${id}/evidence`)).data,
};

export const mediaApi = {
  upload: async (file: File, investigationId: string, onProgress?: (progress: number) => void) => {
    const body = new FormData();
    body.append('file', file);
    body.append('investigation_id', investigationId);
    return (
      await api.post<MediaUploadResponse>('/media/upload', body, {
        headers: { 'Content-Type': undefined },
        timeout: 120_000,
        onUploadProgress: (event) => {
          if (event.total && onProgress) onProgress(Math.round((event.loaded / event.total) * 100));
        },
      })
    ).data;
  },
  get: async (id: string) => (await api.get<MediaAsset>(`/media/${id}`)).data,
  preview: async (id: string) =>
    (await api.get<{ media_id: string; preview_url: string; expires_at: string }>(`/media/${id}/preview`)).data,
  hash: async (id: string) => (await api.get(`/media/${id}/hash`)).data,
};

export const analysisApi = {
  start: async (mediaId: string, options: Record<string, unknown> = {}) =>
    (await api.post<{ job_id: string; status: string; message: string }>(`/analysis/${mediaId}/start`, { options })).data,
  status: async (jobId: string) => (await api.get<AnalysisStatus>(`/analysis/${jobId}`)).data,
  results: async (jobId: string) => (await api.get(`/analysis/${jobId}/results`)).data,
  timeline: async (jobId: string) => (await api.get(`/analysis/${jobId}/timeline`)).data,
  retry: async (jobId: string) => (await api.post(`/analysis/${jobId}/retry`)).data,
};

export const fusionApi = {
  aggregate: async (investigationId: string) => (await api.post<FusionResponse>(`/fusion/${investigationId}`)).data,
};

export const reportsApi = {
  list: async (investigationId: string) =>
    (await api.get<Report[]>(`/reports/investigation/${investigationId}`)).data,
  get: async (reportId: string) => (await api.get<Report>(`/reports/${reportId}`)).data,
  generate: async (investigationId: string, format: 'html' | 'json' = 'html') =>
    (await api.post<{ report_id: string; status: string; message: string }>(`/reports/${investigationId}/generate`, {
      format,
      include_raw_data: false,
    })).data,
  download: async (reportId: string) => (await api.get<ReportDownload>(`/reports/${reportId}/download`)).data,
};

export const healthApi = {
  check: async () => (await api.get<{ status: string; service: string; version: string }>('/health')).data,
};
