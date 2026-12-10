package com.careerpilot.module.application.service;

import com.careerpilot.common.exception.ResourceNotFoundException;
import com.careerpilot.module.application.dto.*;
import com.careerpilot.module.application.entity.ApplicationHistory;
import com.careerpilot.module.application.entity.ApplicationStatus;
import com.careerpilot.module.application.entity.Job;
import com.careerpilot.module.application.entity.JobApplication;
import com.careerpilot.module.application.repository.ApplicationHistoryRepository;
import com.careerpilot.module.application.repository.JobApplicationRepository;
import com.careerpilot.module.notification.service.NotificationService;
import com.careerpilot.module.user.entity.User;
import com.careerpilot.module.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.Collections;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ApplicationServiceImpl implements ApplicationService {

    private final JobApplicationRepository applicationRepository;
    private final ApplicationHistoryRepository historyRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    @Override
    @Transactional
    public ApplicationResponse createApplication(UUID userId, CreateApplicationRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Job job = Job.builder()
                .companyName(request.getJob().getCompanyName().trim())
                .title(request.getJob().getTitle().trim())
                .description(request.getJob().getDescription())
                .location(request.getJob().getLocation())
                .employmentType(request.getJob().getEmploymentType())
                .salaryRange(request.getJob().getSalaryRange())
                .build();

        JobApplication application = JobApplication.builder()
                .user(user)
                .job(job)
                .status(request.getStatus() != null ? request.getStatus() : ApplicationStatus.APPLIED)
                .resumeVersion(request.getResumeVersion())
                .notes(request.getNotes())
                .build();

        ApplicationHistory initialHistory = ApplicationHistory.builder()
                .fromStatus(null)
                .toStatus(application.getStatus())
                .remarks("Application created")
                .build();
        application.addHistory(initialHistory);

        JobApplication saved = applicationRepository.save(application);

        // Send notification
        notificationService.createNotification(
                userId,
                "New Application Tracked",
                "Successfully added application for " + job.getTitle() + " at " + job.getCompanyName(),
                "APPLICATION",
                "/applications"
        );

        return mapToResponse(saved, true);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ApplicationResponse> getApplications(UUID userId, ApplicationStatus status, String query) {
        List<JobApplication> apps;

        if (StringUtils.hasText(query)) {
            apps = applicationRepository.searchApplications(userId, query.trim());
        } else if (status != null) {
            apps = applicationRepository.findByUserIdAndStatusOrderByAppliedDateDesc(userId, status);
        } else {
            apps = applicationRepository.findByUserIdOrderByAppliedDateDesc(userId);
        }

        return apps.stream()
                .map(app -> mapToResponse(app, false))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public ApplicationResponse getApplicationById(UUID userId, UUID applicationId) {
        JobApplication application = applicationRepository.findByIdAndUserId(applicationId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with id: " + applicationId));

        return mapToResponse(application, true);
    }

    @Override
    @Transactional
    public ApplicationResponse updateStatus(UUID userId, UUID applicationId, UpdateStatusRequest request) {
        JobApplication application = applicationRepository.findByIdAndUserId(applicationId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with id: " + applicationId));

        ApplicationStatus oldStatus = application.getStatus();
        if (oldStatus != request.getStatus()) {
            application.setStatus(request.getStatus());

            String remarks = StringUtils.hasText(request.getRemarks())
                    ? request.getRemarks()
                    : "Status updated from " + oldStatus + " to " + request.getStatus();

            ApplicationHistory history = ApplicationHistory.builder()
                    .fromStatus(oldStatus)
                    .toStatus(request.getStatus())
                    .remarks(remarks)
                    .build();
            application.addHistory(history);

            application = applicationRepository.save(application);

            // Send notification
            notificationService.createNotification(
                    userId,
                    "Application Status Updated",
                    "Application for " + application.getJob().getTitle() + " at " + application.getJob().getCompanyName() + " is now " + request.getStatus(),
                    "APPLICATION",
                    "/applications"
            );
        }

        return mapToResponse(application, true);
    }

    @Override
    @Transactional
    public void deleteApplication(UUID userId, UUID applicationId) {
        JobApplication application = applicationRepository.findByIdAndUserId(applicationId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with id: " + applicationId));

        applicationRepository.delete(application);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ApplicationHistoryResponse> getApplicationHistory(UUID userId, UUID applicationId) {
        if (!applicationRepository.findByIdAndUserId(applicationId, userId).isPresent()) {
            throw new ResourceNotFoundException("Application not found with id: " + applicationId);
        }

        return historyRepository.findByApplicationIdOrderByChangedAtDesc(applicationId).stream()
                .map(this::mapToHistoryResponse)
                .collect(Collectors.toList());
    }

    private ApplicationResponse mapToResponse(JobApplication app, boolean includeHistory) {
        JobDto jobDto = JobDto.builder()
                .id(app.getJob().getId())
                .companyName(app.getJob().getCompanyName())
                .title(app.getJob().getTitle())
                .description(app.getJob().getDescription())
                .location(app.getJob().getLocation())
                .employmentType(app.getJob().getEmploymentType())
                .salaryRange(app.getJob().getSalaryRange())
                .build();

        List<ApplicationHistoryResponse> historyResponses = includeHistory && app.getHistory() != null
                ? app.getHistory().stream().map(this::mapToHistoryResponse).collect(Collectors.toList())
                : Collections.emptyList();

        long days = app.getUpdatedAt() != null
                ? java.time.Duration.between(app.getUpdatedAt(), java.time.LocalDateTime.now()).toDays()
                : 0;
        boolean isStagnant = (app.getStatus() == ApplicationStatus.APPLIED || app.getStatus() == ApplicationStatus.SHORTLISTED) && days >= 14;

        return ApplicationResponse.builder()
                .id(app.getId())
                .job(jobDto)
                .status(app.getStatus())
                .resumeVersion(app.getResumeVersion())
                .notes(app.getNotes())
                .appliedDate(app.getAppliedDate())
                .updatedAt(app.getUpdatedAt())
                .history(historyResponses)
                .stagnant(isStagnant)
                .daysInCurrentStatus(days)
                .build();
    }

    private ApplicationHistoryResponse mapToHistoryResponse(ApplicationHistory h) {
        return ApplicationHistoryResponse.builder()
                .id(h.getId())
                .fromStatus(h.getFromStatus())
                .toStatus(h.getToStatus())
                .remarks(h.getRemarks())
                .changedAt(h.getChangedAt())
                .build();
    }
}
