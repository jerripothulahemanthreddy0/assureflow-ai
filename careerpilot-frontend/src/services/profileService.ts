import api from './api';
import type { ApiResponse, UserProfile, SkillDto } from '../types';

export const profileService = {
  async getMyProfile(): Promise<UserProfile> {
    const res = await api.get<ApiResponse<UserProfile>>('/users/me');
    return res.data.data;
  },

  async updateProfile(data: {
    fullName: string;
    headline?: string;
    phone?: string;
    education?: string;
    experience?: string;
    careerInterests?: string;
    preferredRoles?: string;
    locationPreference?: string;
  }): Promise<UserProfile> {
    const res = await api.put<ApiResponse<UserProfile>>('/users/me', data);
    return res.data.data;
  },

  async getSkills(): Promise<SkillDto[]> {
    const res = await api.get<ApiResponse<SkillDto[]>>('/users/me/skills');
    return res.data.data;
  },

  async addSkill(skill: SkillDto): Promise<SkillDto> {
    const res = await api.post<ApiResponse<SkillDto>>('/users/me/skills', skill);
    return res.data.data;
  },

  async deleteSkill(skillId: string): Promise<void> {
    await api.delete(`/users/me/skills/${skillId}`);
  },
};
