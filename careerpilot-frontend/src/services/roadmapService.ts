import api from './api';
import type { ApiResponse, CareerRoadmap } from '../types';

export const roadmapService = {
  async getMyRoadmap(): Promise<CareerRoadmap> {
    const res = await api.get<ApiResponse<CareerRoadmap>>('/roadmaps');
    return res.data.data;
  },

  async generateRoadmap(targetRole?: string): Promise<CareerRoadmap> {
    const params: Record<string, string> = {};
    if (targetRole) params.targetRole = targetRole;
    const res = await api.post<ApiResponse<CareerRoadmap>>('/roadmaps/generate', null, { params });
    return res.data.data;
  },

  async updateNodeStatus(roadmapId: string, nodeId: string, status: string): Promise<CareerRoadmap> {
    const res = await api.patch<ApiResponse<CareerRoadmap>>(
      `/roadmaps/${roadmapId}/nodes/${nodeId}`,
      null,
      { params: { status } }
    );
    return res.data.data;
  },
};
