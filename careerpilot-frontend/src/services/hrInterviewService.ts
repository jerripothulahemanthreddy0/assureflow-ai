import api from './api';
import type {
  ApiResponse,
  HrInterview,
  HrEvaluation,
  CreateHrInterviewRequest,
  UpdateHrInterviewRequest,
  HrEvaluationRequest,
} from '../types';

export const hrInterviewService = {
  // Candidate
  async getMyInterviews(): Promise<HrInterview[]> {
    const res = await api.get<ApiResponse<HrInterview[]>>('/hr-interviews');
    return res.data.data;
  },

  async getInterview(id: string): Promise<HrInterview> {
    const res = await api.get<ApiResponse<HrInterview>>(`/hr-interviews/${id}`);
    return res.data.data;
  },

  async accept(id: string): Promise<HrInterview> {
    const res = await api.post<ApiResponse<HrInterview>>(`/hr-interviews/${id}/accept`);
    return res.data.data;
  },

  async decline(id: string): Promise<HrInterview> {
    const res = await api.post<ApiResponse<HrInterview>>(`/hr-interviews/${id}/decline`);
    return res.data.data;
  },

  async getMyEvaluations(id: string): Promise<HrEvaluation[]> {
    const res = await api.get<ApiResponse<HrEvaluation[]>>(`/hr-interviews/${id}/evaluations`);
    return res.data.data;
  },

  // Recruiter
  async schedule(body: CreateHrInterviewRequest): Promise<HrInterview> {
    const res = await api.post<ApiResponse<HrInterview>>('/recruiter/hr-interviews', body);
    return res.data.data;
  },

  async listRecruiterInterviews(): Promise<HrInterview[]> {
    const res = await api.get<ApiResponse<HrInterview[]>>('/recruiter/hr-interviews');
    return res.data.data;
  },

  async getRecruiterInterview(id: string): Promise<HrInterview> {
    const res = await api.get<ApiResponse<HrInterview>>(`/recruiter/hr-interviews/${id}`);
    return res.data.data;
  },

  async updateInterview(id: string, body: UpdateHrInterviewRequest): Promise<HrInterview> {
    const res = await api.patch<ApiResponse<HrInterview>>(`/recruiter/hr-interviews/${id}`, body);
    return res.data.data;
  },

  async completeInterview(id: string): Promise<HrInterview> {
    const res = await api.post<ApiResponse<HrInterview>>(`/recruiter/hr-interviews/${id}/complete`);
    return res.data.data;
  },

  async submitEvaluation(id: string, body: HrEvaluationRequest): Promise<HrEvaluation> {
    const res = await api.post<ApiResponse<HrEvaluation>>(`/recruiter/hr-interviews/${id}/evaluation`, body);
    return res.data.data;
  },

  async releaseFeedback(id: string): Promise<HrInterview> {
    const res = await api.post<ApiResponse<HrInterview>>(`/recruiter/hr-interviews/${id}/release-feedback`);
    return res.data.data;
  },

  async getRecruiterEvaluations(id: string): Promise<HrEvaluation[]> {
    const res = await api.get<ApiResponse<HrEvaluation[]>>(`/recruiter/hr-interviews/${id}/evaluations`);
    return res.data.data;
  },
};