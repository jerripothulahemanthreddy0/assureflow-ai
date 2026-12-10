import api from './api';
import type { ApiResponse, DashboardMetrics } from '../types';

export const analyticsService = {
  async getDashboardMetrics(): Promise<DashboardMetrics> {
    const res = await api.get<ApiResponse<DashboardMetrics>>('/analytics/dashboard');
    return res.data.data;
  },
};
