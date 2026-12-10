import api from './api';
import type { ApiResponse, Job } from '../types';

export const jobService = {
  async searchJobs(query?: string, location?: string, employmentType?: string): Promise<Job[]> {
    const params: Record<string, string> = {};
    if (query) params.query = query;
    if (location) params.location = location;
    if (employmentType) params.employmentType = employmentType;

    const res = await api.get<ApiResponse<Job[]>>('/jobs', { params });
    return res.data.data;
  },

  async getJobById(id: string): Promise<Job> {
    const res = await api.get<ApiResponse<Job>>(`/jobs/${id}`);
    return res.data.data;
  },

  async createJob(data: Job): Promise<Job> {
    const res = await api.post<ApiResponse<Job>>('/jobs', data);
    return res.data.data;
  },

  async getSavedJobs(): Promise<Job[]> {
    const res = await api.get<ApiResponse<Job[]>>('/jobs/saved');
    return res.data.data;
  },

  async saveJob(id: string): Promise<Job> {
    const res = await api.post<ApiResponse<Job>>(`/jobs/${id}/save`);
    return res.data.data;
  },

  async unsaveJob(id: string): Promise<void> {
    await api.delete(`/jobs/${id}/save`);
  },
};
