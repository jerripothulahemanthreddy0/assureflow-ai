package com.careerpilot.module.application.service;

import com.careerpilot.common.exception.ResourceNotFoundException;
import com.careerpilot.module.application.dto.JobDto;
import com.careerpilot.module.application.entity.Job;
import com.careerpilot.module.application.entity.SavedJob;
import com.careerpilot.module.application.repository.JobRepository;
import com.careerpilot.module.application.repository.SavedJobRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class JobServiceImpl implements JobService {

    private final JobRepository jobRepository;
    private final SavedJobRepository savedJobRepository;

    @Override
    @Transactional(readOnly = true)
    public List<JobDto> searchJobs(String query, String location, String employmentType) {
        String cleanQuery = StringUtils.hasText(query) ? query.trim() : null;
        String cleanLocation = StringUtils.hasText(location) ? location.trim() : null;
        String cleanType = StringUtils.hasText(employmentType) ? employmentType.trim() : null;

        List<Job> jobs = jobRepository.searchJobs(cleanQuery, cleanLocation, cleanType);
        return jobs.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public JobDto getJobById(UUID id) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + id));
        return mapToDto(job);
    }

    @Override
    @Transactional
    public JobDto createJob(JobDto dto) {
        Job job = Job.builder()
                .title(dto.getTitle().trim())
                .companyName(dto.getCompanyName().trim())
                .description(dto.getDescription())
                .location(dto.getLocation())
                .employmentType(dto.getEmploymentType())
                .salaryRange(dto.getSalaryRange())
                .build();
        Job saved = jobRepository.save(job);
        return mapToDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<JobDto> getSavedJobs(UUID userId) {
        return savedJobRepository.findByUserIdOrderBySavedAtDesc(userId).stream()
                .map(savedJob -> mapToDto(savedJob.getJob()))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public JobDto saveJob(UUID userId, UUID jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + jobId));

        if (!savedJobRepository.existsByUserIdAndJobId(userId, jobId)) {
            SavedJob savedJob = SavedJob.builder()
                    .userId(userId)
                    .job(job)
                    .build();
            savedJobRepository.save(savedJob);
        }
        return mapToDto(job);
    }

    @Override
    @Transactional
    public void unsaveJob(UUID userId, UUID jobId) {
        savedJobRepository.findByUserIdAndJobId(userId, jobId)
                .ifPresent(savedJobRepository::delete);
    }

    private JobDto mapToDto(Job job) {
        return JobDto.builder()
                .id(job.getId())
                .title(job.getTitle())
                .companyName(job.getCompanyName())
                .description(job.getDescription())
                .location(job.getLocation())
                .employmentType(job.getEmploymentType())
                .salaryRange(job.getSalaryRange())
                .build();
    }
}
