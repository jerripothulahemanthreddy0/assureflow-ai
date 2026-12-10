import api from './api';
import type {
  ApiResponse,
  Resume,
  CreateResumeRequest,
  ParsedResumeDto,
  ResumeMatchRequest,
  ResumeMatchResultDto,
} from '../types';

export const resumeService = {
  async getResumes(): Promise<Resume[]> {
    const res = await api.get<ApiResponse<Resume[]>>('/resumes');
    return res.data.data;
  },

  async getResumeById(id: string): Promise<Resume> {
    const res = await api.get<ApiResponse<Resume>>(`/resumes/${id}`);
    return res.data.data;
  },

  async createResume(data: CreateResumeRequest): Promise<Resume> {
    const res = await api.post<ApiResponse<Resume>>('/resumes', data);
    return res.data.data;
  },

  async updateResume(id: string, data: CreateResumeRequest): Promise<Resume> {
    const res = await api.put<ApiResponse<Resume>>(`/resumes/${id}`, data);
    return res.data.data;
  },

  async deleteResume(id: string): Promise<void> {
    await api.delete(`/resumes/${id}`);
  },

  async setDefaultResume(id: string): Promise<Resume> {
    const res = await api.patch<ApiResponse<Resume>>(`/resumes/${id}/default`);
    return res.data.data;
  },

  async uploadPdf(file: File): Promise<ParsedResumeDto> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post<ApiResponse<ParsedResumeDto>>('/resumes/upload-pdf', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data.data;
  },

  async matchJob(data: ResumeMatchRequest): Promise<ResumeMatchResultDto> {
    const res = await api.post<ApiResponse<ResumeMatchResultDto>>('/resumes/match-job', data);
    return res.data.data;
  },
};
