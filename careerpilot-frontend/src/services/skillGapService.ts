import api from './api';
import type { ApiResponse, SkillGapReport, AnalyzeJobRequest } from '../types';

export const skillGapService = {
  async analyzeJob(data: AnalyzeJobRequest): Promise<SkillGapReport> {
    const res = await api.post<ApiResponse<SkillGapReport>>('/skills/analyze', data);
    return res.data.data;
  },

  async getAnalysisHistory(): Promise<SkillGapReport[]> {
    const res = await api.get<ApiResponse<SkillGapReport[]>>('/skills/analyze/history');
    return res.data.data;
  },

  async getAnalysisById(id: string): Promise<SkillGapReport> {
    const res = await api.get<ApiResponse<SkillGapReport>>(`/skills/analyze/${id}`);
    return res.data.data;
  },
};
