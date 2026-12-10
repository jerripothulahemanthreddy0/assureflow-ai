package com.careerpilot.module.application.service;

import com.careerpilot.module.application.dto.JobDto;

import java.util.List;
import java.util.UUID;

public interface JobService {
    List<JobDto> searchJobs(String query, String location, String employmentType);
    JobDto getJobById(UUID id);
    JobDto createJob(JobDto jobDto);
    List<JobDto> getSavedJobs(UUID userId);
    JobDto saveJob(UUID userId, UUID jobId);
    void unsaveJob(UUID userId, UUID jobId);
}
