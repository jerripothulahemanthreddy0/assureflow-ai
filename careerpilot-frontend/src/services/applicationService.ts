import api from './api';
import type {
  ApiResponse,
  JobApplication,
  CreateApplicationRequest,
  UpdateStatusRequest,
  ApplicationHistory,
  ApplicationStatus,
} from '../types';

export const applicationService = {
  async getApplications(status?: ApplicationStatus, query?: string): Promise<JobApplication[]> {
    const params: Record<string, string> = {};
    if (status) params.status = status;
    if (query) params.query = query;

    const res = await api.get<ApiResponse<JobApplication[]>>('/applications', { params });
    return res.data.data;
  },

  async getApplicationById(id: string): Promise<JobApplication> {
    const res = await api.get<ApiResponse<JobApplication>>(`/applications/${id}`);
    return res.data.data;
  },

  async createApplication(data: CreateApplicationRequest): Promise<JobApplication> {
    const res = await api.post<ApiResponse<JobApplication>>('/applications', data);
    return res.data.data;
  },

  async updateStatus(id: string, data: UpdateStatusRequest): Promise<JobApplication> {
    const res = await api.patch<ApiResponse<JobApplication>>(`/applications/${id}/status`, data);
    return res.data.data;
  },

  async deleteApplication(id: string): Promise<void> {
    await api.delete(`/applications/${id}`);
  },

  async getApplicationHistory(id: string): Promise<ApplicationHistory[]> {
    const res = await api.get<ApiResponse<ApplicationHistory[]>>(`/applications/${id}/history`);
    return res.data.data;
  },
};
