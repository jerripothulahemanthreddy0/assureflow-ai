package com.careerpilot.module.hrinterview.service;

import com.careerpilot.common.exception.ResourceNotFoundException;
import com.careerpilot.module.hrinterview.dto.*;
import com.careerpilot.module.hrinterview.entity.HrInterview;
import com.careerpilot.module.hrinterview.entity.HrInterviewEvaluation;
import com.careerpilot.module.hrinterview.repository.HrInterviewEvaluationRepository;
import com.careerpilot.module.hrinterview.repository.HrInterviewRepository;
import com.careerpilot.module.notification.service.NotificationService;
import com.careerpilot.module.user.entity.User;
import com.careerpilot.module.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class HrInterviewServiceImpl implements HrInterviewService {

    private final HrInterviewRepository interviewRepository;
    private final HrInterviewEvaluationRepository evaluationRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    @Override
    @Transactional
    public HrInterviewDto scheduleInterview(UUID recruiterUserId, CreateHrInterviewRequest request) {
        User candidate = resolveCandidate(request);

        HrInterview interview = HrInterview.builder()
                .candidateUserId(candidate.getId())
                .recruiterUserId(recruiterUserId)
                .jobRole(request.getJobRole().trim())
                .interviewType(request.getInterviewType().toUpperCase().trim())
                .difficulty(request.getDifficulty().toUpperCase().trim())
                .status("INVITED")
                .scheduledAt(request.getScheduledAt())
                .durationMinutes(request.getDurationMinutes())
                .meetingProvider(normalizeProvider(request.getMeetingProvider()))
                .meetingLink(request.getMeetingLink())
                .notes(request.getNotes())
                .build();

        HrInterview saved = interviewRepository.save(interview);

        notificationService.createNotification(
                candidate.getId(),
                "New interview invitation",
                "You have been invited to a " + saved.getJobRole() + " interview.",
                "INTERVIEW",
                "/hr-interviews"
        );

        return toDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<HrInterviewDto> getCandidateInterviews(UUID candidateUserId) {
        return interviewRepository.findByCandidateUserIdOrderByScheduledAtDesc(candidateUserId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<HrInterviewDto> getRecruiterInterviews(UUID recruiterUserId) {
        return interviewRepository.findByRecruiterUserIdOrderByScheduledAtDesc(recruiterUserId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public HrInterviewDto getCandidateInterview(UUID candidateUserId, UUID interviewId) {
        return toDto(interviewRepository.findByIdAndCandidateUserId(interviewId, candidateUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview not found with id: " + interviewId)));
    }

    @Override
    @Transactional(readOnly = true)
    public HrInterviewDto getRecruiterInterview(UUID recruiterUserId, UUID interviewId) {
        return toDto(interviewRepository.findByIdAndRecruiterUserId(interviewId, recruiterUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview not found with id: " + interviewId)));
    }

    @Override
    @Transactional
    public HrInterviewDto acceptInvitation(UUID candidateUserId, UUID interviewId) {
        HrInterview interview = interviewRepository.findByIdAndCandidateUserId(interviewId, candidateUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview not found with id: " + interviewId));
        if (!"INVITED".equals(interview.getStatus())) {
            throw new IllegalStateException("Only invited interviews can be accepted.");
        }
        interview.setStatus("ACCEPTED");
        HrInterview saved = interviewRepository.save(interview);
        notificationService.createNotification(
                interview.getRecruiterUserId(),
                "Candidate accepted invitation",
                "A candidate accepted the " + interview.getJobRole() + " interview invitation.",
                "INTERVIEW",
                "/recruiter/hr-interviews"
        );
        return toDto(saved);
    }

    @Override
    @Transactional
    public HrInterviewDto declineInvitation(UUID candidateUserId, UUID interviewId) {
        HrInterview interview = interviewRepository.findByIdAndCandidateUserId(interviewId, candidateUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview not found with id: " + interviewId));
        if (!"INVITED".equals(interview.getStatus())) {
            throw new IllegalStateException("Only invited interviews can be declined.");
        }
        interview.setStatus("DECLINED");
        HrInterview saved = interviewRepository.save(interview);
        notificationService.createNotification(
                interview.getRecruiterUserId(),
                "Candidate declined invitation",
                "A candidate declined the " + interview.getJobRole() + " interview invitation.",
                "INTERVIEW",
                "/recruiter/hr-interviews"
        );
        return toDto(saved);
    }

    @Override
    @Transactional
    public HrInterviewDto updateInterview(UUID recruiterUserId, UUID interviewId, UpdateHrInterviewRequest request) {
        HrInterview interview = interviewRepository.findByIdAndRecruiterUserId(interviewId, recruiterUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview not found with id: " + interviewId));

        if ("CANCELLED".equals(request.getStatus())) {
            if (!"INVITED".equals(interview.getStatus()) && !"ACCEPTED".equals(interview.getStatus())) {
                throw new IllegalStateException("Only invited or accepted interviews can be cancelled.");
            }
            interview.setStatus("CANCELLED");
        }
        if (request.getScheduledAt() != null) {
            interview.setScheduledAt(request.getScheduledAt());
        }
        if (request.getMeetingLink() != null) {
            interview.setMeetingLink(request.getMeetingLink());
        }
        if (request.getNotes() != null) {
            interview.setNotes(request.getNotes());
        }
        return toDto(interviewRepository.save(interview));
    }

    @Override
    @Transactional
    public HrInterviewDto completeInterview(UUID recruiterUserId, UUID interviewId) {
        HrInterview interview = interviewRepository.findByIdAndRecruiterUserId(interviewId, recruiterUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview not found with id: " + interviewId));
        if (!"ACCEPTED".equals(interview.getStatus())) {
            throw new IllegalStateException("Only accepted interviews can be marked completed.");
        }
        interview.setStatus("COMPLETED");
        return toDto(interviewRepository.save(interview));
    }

    @Override
    @Transactional
    public HrEvaluationDto submitEvaluation(UUID recruiterUserId, UUID interviewId, HrEvaluationRequest request) {
        HrInterview interview = interviewRepository.findByIdAndRecruiterUserId(interviewId, recruiterUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview not found with id: " + interviewId));
        if (!"COMPLETED".equals(interview.getStatus())) {
            throw new IllegalStateException("Only completed interviews can be evaluated.");
        }
        if (evaluationRepository.existsByInterviewId(interviewId)) {
            throw new IllegalStateException("An evaluation already exists for this interview.");
        }

        HrInterviewEvaluation evaluation = HrInterviewEvaluation.builder()
                .interviewId(interviewId)
                .recruiterUserId(recruiterUserId)
                .overallScore(request.getOverallScore())
                .technicalScore(request.getTechnicalScore())
                .communicationScore(request.getCommunicationScore())
                .cultureScore(request.getCultureScore())
                .strengths(request.getStrengths())
                .improvements(request.getImprovements())
                .feedback(request.getFeedback())
                .build();

        HrInterviewEvaluation saved = evaluationRepository.save(evaluation);

        notificationService.createNotification(
                interview.getCandidateUserId(),
                "Interview evaluation available",
                "Your " + interview.getJobRole() + " interview evaluation is ready.",
                "INTERVIEW",
                "/hr-interviews"
        );

        return toDto(saved);
    }

    @Override
    @Transactional
    public HrInterviewDto releaseFeedback(UUID recruiterUserId, UUID interviewId) {
        HrInterview interview = interviewRepository.findByIdAndRecruiterUserId(interviewId, recruiterUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview not found with id: " + interviewId));
        if (!evaluationRepository.existsByInterviewId(interviewId)) {
            throw new IllegalStateException("Cannot release feedback before an evaluation is submitted.");
        }
        interview.setFeedbackReleased(true);
        HrInterview saved = interviewRepository.save(interview);
        notificationService.createNotification(
                interview.getCandidateUserId(),
                "Interview feedback released",
                "Feedback for your " + interview.getJobRole() + " interview is now available.",
                "INTERVIEW",
                "/hr-interviews"
        );
        return toDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<HrEvaluationDto> getCandidateEvaluations(UUID candidateUserId, UUID interviewId) {
        HrInterview interview = interviewRepository.findByIdAndCandidateUserId(interviewId, candidateUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview not found with id: " + interviewId));
        if (!interview.isFeedbackReleased()) {
            throw new ResourceNotFoundException("Feedback has not been released for this interview.");
        }
        return evaluationRepository.findByInterviewId(interviewId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<HrEvaluationDto> getRecruiterEvaluations(UUID recruiterUserId, UUID interviewId) {
        interviewRepository.findByIdAndRecruiterUserId(interviewId, recruiterUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview not found with id: " + interviewId));
        return evaluationRepository.findByInterviewId(interviewId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    private User resolveCandidate(CreateHrInterviewRequest request) {
        if (request.getCandidateUserId() != null) {
            return userRepository.findById(request.getCandidateUserId())
                    .orElseThrow(() -> new ResourceNotFoundException("Candidate not found with id: " + request.getCandidateUserId()));
        }
        if (request.getCandidateEmail() != null && !request.getCandidateEmail().isBlank()) {
            return userRepository.findByEmail(request.getCandidateEmail().toLowerCase().trim())
                    .orElseThrow(() -> new ResourceNotFoundException("Candidate not found with email: " + request.getCandidateEmail()));
        }
        throw new IllegalArgumentException("Candidate user id or email is required.");
    }

    private String normalizeProvider(String provider) {
        if (provider == null || provider.isBlank()) {
            return "IN_APP";
        }
        return provider.toUpperCase().trim();
    }

    private HrInterviewDto toDto(HrInterview i) {
        return HrInterviewDto.builder()
                .id(i.getId())
                .candidateUserId(i.getCandidateUserId())
                .recruiterUserId(i.getRecruiterUserId())
                .jobRole(i.getJobRole())
                .interviewType(i.getInterviewType())
                .difficulty(i.getDifficulty())
                .status(i.getStatus())
                .scheduledAt(i.getScheduledAt())
                .durationMinutes(i.getDurationMinutes())
                .meetingProvider(i.getMeetingProvider())
                .meetingLink(i.getMeetingLink())
                .notes(i.getNotes())
                .feedbackReleased(i.isFeedbackReleased())
                .createdAt(i.getCreatedAt())
                .updatedAt(i.getUpdatedAt())
                .build();
    }

    private HrEvaluationDto toDto(HrInterviewEvaluation e) {
        return HrEvaluationDto.builder()
                .id(e.getId())
                .interviewId(e.getInterviewId())
                .recruiterUserId(e.getRecruiterUserId())
                .overallScore(e.getOverallScore())
                .technicalScore(e.getTechnicalScore())
                .communicationScore(e.getCommunicationScore())
                .cultureScore(e.getCultureScore())
                .strengths(e.getStrengths())
                .improvements(e.getImprovements())
                .feedback(e.getFeedback())
                .createdAt(e.getCreatedAt())
                .build();
    }
}