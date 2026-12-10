package com.careerpilot.module.resume.service;

import com.careerpilot.module.resume.dto.CreateResumeRequest;
import com.careerpilot.module.resume.dto.ResumeDto;
import com.careerpilot.module.resume.dto.ResumeMatchRequest;
import com.careerpilot.module.resume.dto.ResumeMatchResultDto;

import java.util.List;
import java.util.UUID;

public interface ResumeService {
    List<ResumeDto> getResumes(UUID userId);
    ResumeDto getResumeById(UUID userId, UUID id);
    ResumeDto createResume(UUID userId, CreateResumeRequest request);
    ResumeDto updateResume(UUID userId, UUID id, CreateResumeRequest request);
    void deleteResume(UUID userId, UUID id);
    ResumeDto setDefaultResume(UUID userId, UUID id);
    ResumeMatchResultDto matchResumeToJob(UUID userId, ResumeMatchRequest request);
}
