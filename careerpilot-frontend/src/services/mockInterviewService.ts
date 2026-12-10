import api from './api';
import type {
  ApiResponse,
  MockInterviewSession,
  StartInterviewRequest,
  SubmitAnswerRequest,
} from '../types';

export const mockInterviewService = {
  async startInterview(data: StartInterviewRequest): Promise<MockInterviewSession> {
    const res = await api.post<ApiResponse<MockInterviewSession>>('/mock-interviews', data);
    return res.data.data;
  },

  async submitAnswer(sessionId: string, data: SubmitAnswerRequest): Promise<MockInterviewSession> {
    const res = await api.post<ApiResponse<MockInterviewSession>>(`/mock-interviews/${sessionId}/answers`, data);
    return res.data.data;
  },

  async getMySessions(): Promise<MockInterviewSession[]> {
    const res = await api.get<ApiResponse<MockInterviewSession[]>>('/mock-interviews');
    return res.data.data;
  },

  async getSessionById(id: string): Promise<MockInterviewSession> {
    const res = await api.get<ApiResponse<MockInterviewSession>>(`/mock-interviews/${id}`);
    return res.data.data;
  },
};
