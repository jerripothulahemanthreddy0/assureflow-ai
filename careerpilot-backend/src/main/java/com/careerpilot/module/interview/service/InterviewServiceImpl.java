package com.careerpilot.module.interview.service;

import com.careerpilot.common.exception.ResourceNotFoundException;
import com.careerpilot.module.application.entity.ApplicationStatus;
import com.careerpilot.module.application.entity.JobApplication;
import com.careerpilot.module.application.repository.JobApplicationRepository;
import com.careerpilot.module.interview.dto.InterviewResponse;
import com.careerpilot.module.interview.dto.ScheduleInterviewRequest;
import com.careerpilot.module.interview.entity.Interview;
import com.careerpilot.module.interview.repository.InterviewRepository;
import com.careerpilot.module.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InterviewServiceImpl implements InterviewService {

    private final InterviewRepository interviewRepository;
    private final JobApplicationRepository applicationRepository;
    private final NotificationService notificationService;

    @Override
    @Transactional
    public InterviewResponse scheduleInterview(UUID userId, ScheduleInterviewRequest request) {
        JobApplication application = applicationRepository.findByIdAndUserId(request.getApplicationId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found or unauthorized"));

        // If the application was only APPLIED or SHORTLISTED, advance status to INTERVIEW automatically
        if (application.getStatus() == ApplicationStatus.APPLIED || application.getStatus() == ApplicationStatus.SHORTLISTED) {
            application.setStatus(ApplicationStatus.INTERVIEW);
            applicationRepository.save(application);
        }

        Interview interview = Interview.builder()
                .userId(userId)
                .application(application)
                .scheduledTime(request.getScheduledTime())
                .interviewType(request.getInterviewType())
                .roundName(request.getRoundName())
                .meetingLink(request.getMeetingLink())
                .interviewerInfo(request.getInterviewerInfo())
                .notes(request.getNotes())
                .outcome("PENDING")
                .build();

        Interview saved = interviewRepository.save(interview);

        // Send notification
        String timeStr = request.getScheduledTime() != null
                ? request.getScheduledTime().format(DateTimeFormatter.ofPattern("MMM dd, yyyy HH:mm"))
                : "soon";

        notificationService.createNotification(
                userId,
                "Interview Scheduled",
                request.getRoundName() + " (" + request.getInterviewType() + ") scheduled for " +
                        application.getJob().getCompanyName() + " on " + timeStr,
                "INTERVIEW",
                "/interviews"
        );

        return mapToResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<InterviewResponse> getUpcomingInterviews(UUID userId) {
        return interviewRepository.findByUserIdAndScheduledTimeAfterOrderByScheduledTimeAsc(userId, LocalDateTime.now())
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<InterviewResponse> getAllInterviews(UUID userId) {
        return interviewRepository.findByUserIdOrderByScheduledTimeAsc(userId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deleteInterview(UUID userId, UUID interviewId) {
        Interview interview = interviewRepository.findByIdAndUserId(interviewId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview not found or unauthorized"));

        interviewRepository.delete(interview);
    }

    private InterviewResponse mapToResponse(Interview i) {
        return InterviewResponse.builder()
                .id(i.getId())
                .applicationId(i.getApplication().getId())
                .companyName(i.getApplication().getJob().getCompanyName())
                .jobTitle(i.getApplication().getJob().getTitle())
                .scheduledTime(i.getScheduledTime())
                .interviewType(i.getInterviewType())
                .roundName(i.getRoundName())
                .meetingLink(i.getMeetingLink())
                .interviewerInfo(i.getInterviewerInfo())
                .notes(i.getNotes())
                .outcome(i.getOutcome())
                .build();
    }
}
