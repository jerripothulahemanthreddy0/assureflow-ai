import api from './api';
import type { ApiResponse, CareerRecommendation, InterviewQuestion } from '../types';

export const careerService = {
  async getRecommendations(): Promise<CareerRecommendation[]> {
    const res = await api.get<ApiResponse<CareerRecommendation[]>>('/career/recommendations');
    return res.data.data;
  },

  async getInterviewPrep(category?: string): Promise<InterviewQuestion[]> {
    const params: Record<string, string> = {};
    if (category && category !== 'ALL') params.category = category;

    const res = await api.get<ApiResponse<InterviewQuestion[]>>('/career/interview-prep', { params });
    return res.data.data;
  },
};
