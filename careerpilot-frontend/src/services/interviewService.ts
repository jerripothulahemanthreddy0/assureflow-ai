import api from './api';
import type { ApiResponse, Interview, ScheduleInterviewRequest } from '../types';

export const interviewService = {
  async getAllInterviews(): Promise<Interview[]> {
    const res = await api.get<ApiResponse<Interview[]>>('/interviews');
    return res.data.data;
  },

  async getUpcomingInterviews(): Promise<Interview[]> {
    const res = await api.get<ApiResponse<Interview[]>>('/interviews/upcoming');
    return res.data.data;
  },

  async scheduleInterview(data: ScheduleInterviewRequest): Promise<Interview> {
    const res = await api.post<ApiResponse<Interview>>('/interviews', data);
    return res.data.data;
  },

  async deleteInterview(id: string): Promise<void> {
    await api.delete(`/interviews/${id}`);
  },
};
