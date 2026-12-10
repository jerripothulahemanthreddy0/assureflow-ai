package com.careerpilot.module.hrinterview;

import com.careerpilot.common.exception.ResourceNotFoundException;
import com.careerpilot.module.hrinterview.dto.*;
import com.careerpilot.module.hrinterview.entity.HrInterview;
import com.careerpilot.module.hrinterview.entity.HrInterviewEvaluation;
import com.careerpilot.module.hrinterview.repository.HrInterviewEvaluationRepository;
import com.careerpilot.module.hrinterview.repository.HrInterviewRepository;
import com.careerpilot.module.hrinterview.service.HrInterviewServiceImpl;
import com.careerpilot.module.notification.service.NotificationService;
import com.careerpilot.module.user.entity.Role;
import com.careerpilot.module.user.entity.User;
import com.careerpilot.module.user.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class HrInterviewServiceImplTest {

    @Mock
    private HrInterviewRepository interviewRepository;

    @Mock
    private HrInterviewEvaluationRepository evaluationRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private NotificationService notificationService;

    @InjectMocks
    private HrInterviewServiceImpl service;

    private User candidate(UUID id) {
        return User.builder().id(id).email("cand@example.com").fullName("Cand").role(Role.ROLE_USER).build();
    }

    private HrInterview interview(UUID id, UUID candidateId, UUID recruiterId, String status) {
        return HrInterview.builder()
                .id(id)
                .candidateUserId(candidateId)
                .recruiterUserId(recruiterId)
                .jobRole("Java Developer")
                .interviewType("TECHNICAL")
                .difficulty("INTERMEDIATE")
                .status(status)
                .build();
    }

    @Test
    @DisplayName("Scheduling creates an INVITED interview and notifies the candidate")
    void schedulesAndNotifies() {
        UUID candidateId = UUID.randomUUID();
        UUID recruiterId = UUID.randomUUID();
        when(userRepository.findById(candidateId)).thenReturn(Optional.of(candidate(candidateId)));
        when(interviewRepository.save(any())).thenAnswer(inv -> {
            HrInterview h = inv.getArgument(0);
            h.setId(UUID.randomUUID());
            return h;
        });

        CreateHrInterviewRequest request = CreateHrInterviewRequest.builder()
                .candidateUserId(candidateId)
                .jobRole("Java Developer")
                .interviewType("TECHNICAL")
                .difficulty("INTERMEDIATE")
                .scheduledAt(LocalDateTime.now().plusDays(1))
                .build();

        HrInterviewDto dto = service.scheduleInterview(recruiterId, request);

        assertEquals("INVITED", dto.getStatus());
        assertEquals(candidateId, dto.getCandidateUserId());
        verify(notificationService).createNotification(eq(candidateId), anyString(), anyString(), eq("INTERVIEW"), anyString());
    }

    @Test
    @DisplayName("Candidate can accept an invited interview")
    void acceptsInvitation() {
        UUID candidateId = UUID.randomUUID();
        UUID recruiterId = UUID.randomUUID();
        HrInterview h = interview(UUID.randomUUID(), candidateId, recruiterId, "INVITED");
        when(interviewRepository.findByIdAndCandidateUserId(h.getId(), candidateId)).thenReturn(Optional.of(h));
        when(interviewRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        HrInterviewDto dto = service.acceptInvitation(candidateId, h.getId());

        assertEquals("ACCEPTED", dto.getStatus());
        verify(notificationService).createNotification(eq(recruiterId), anyString(), anyString(), eq("INTERVIEW"), anyString());
    }

    @Test
    @DisplayName("Accepting a non-invited interview is rejected")
    void rejectsInvalidAcceptTransition() {
        UUID candidateId = UUID.randomUUID();
        HrInterview h = interview(UUID.randomUUID(), candidateId, UUID.randomUUID(), "ACCEPTED");
        when(interviewRepository.findByIdAndCandidateUserId(h.getId(), candidateId)).thenReturn(Optional.of(h));

        assertThrows(IllegalStateException.class, () -> service.acceptInvitation(candidateId, h.getId()));
    }

    @Test
    @DisplayName("Candidate cannot read another user's interview (IDOR)")
    void candidateCannotReadForeignInterview() {
        UUID candidateId = UUID.randomUUID();
        UUID otherId = UUID.randomUUID();
        when(interviewRepository.findByIdAndCandidateUserId(otherId, candidateId)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> service.getCandidateInterview(candidateId, otherId));
    }

    @Test
    @DisplayName("Recruiter cannot access a candidate's interview by id (IDOR)")
    void recruiterCannotReadForeignInterview() {
        UUID recruiterId = UUID.randomUUID();
        UUID id = UUID.randomUUID();
        when(interviewRepository.findByIdAndRecruiterUserId(id, recruiterId)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> service.getRecruiterInterview(recruiterId, id));
    }

    @Test
    @DisplayName("Evaluation requires a COMPLETED interview")
    void evaluationRequiresCompleted() {
        UUID recruiterId = UUID.randomUUID();
        HrInterview h = interview(UUID.randomUUID(), UUID.randomUUID(), recruiterId, "ACCEPTED");
        when(interviewRepository.findByIdAndRecruiterUserId(h.getId(), recruiterId)).thenReturn(Optional.of(h));

        HrEvaluationRequest req = HrEvaluationRequest.builder().overallScore(80).build();
        assertThrows(IllegalStateException.class, () -> service.submitEvaluation(recruiterId, h.getId(), req));
    }

    @Test
    @DisplayName("Recruiter can evaluate a completed interview")
    void evaluatesCompletedInterview() {
        UUID recruiterId = UUID.randomUUID();
        HrInterview h = interview(UUID.randomUUID(), UUID.randomUUID(), recruiterId, "COMPLETED");
        when(interviewRepository.findByIdAndRecruiterUserId(h.getId(), recruiterId)).thenReturn(Optional.of(h));
        when(evaluationRepository.existsByInterviewId(h.getId())).thenReturn(false);
        when(evaluationRepository.save(any())).thenAnswer(inv -> {
            HrInterviewEvaluation e = inv.getArgument(0);
            e.setId(UUID.randomUUID());
            return e;
        });

        HrEvaluationRequest req = HrEvaluationRequest.builder().overallScore(85).technicalScore(8).build();
        HrEvaluationDto dto = service.submitEvaluation(recruiterId, h.getId(), req);

        assertEquals(85, dto.getOverallScore());
        verify(notificationService).createNotification(any(), anyString(), anyString(), eq("INTERVIEW"), anyString());
    }

    @Test
    @DisplayName("Candidate evaluations are hidden until feedback is released")
    void candidateEvaluationsHiddenUntilReleased() {
        UUID candidateId = UUID.randomUUID();
        HrInterview h = interview(UUID.randomUUID(), candidateId, UUID.randomUUID(), "COMPLETED");
        h.setFeedbackReleased(false);
        when(interviewRepository.findByIdAndCandidateUserId(h.getId(), candidateId)).thenReturn(Optional.of(h));

        assertThrows(ResourceNotFoundException.class, () -> service.getCandidateEvaluations(candidateId, h.getId()));
    }

    @Test
    @DisplayName("Releasing feedback makes evaluations visible and notifies candidate")
    void releasesFeedback() {
        UUID recruiterId = UUID.randomUUID();
        UUID candidateId = UUID.randomUUID();
        HrInterview h = interview(UUID.randomUUID(), candidateId, recruiterId, "COMPLETED");
        when(interviewRepository.findByIdAndRecruiterUserId(h.getId(), recruiterId)).thenReturn(Optional.of(h));
        when(evaluationRepository.existsByInterviewId(h.getId())).thenReturn(true);
        when(interviewRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        HrInterviewDto dto = service.releaseFeedback(recruiterId, h.getId());

        assertTrue(dto.isFeedbackReleased());
        verify(notificationService).createNotification(eq(candidateId), anyString(), anyString(), eq("INTERVIEW"), anyString());
    }

    @Test
    @DisplayName("Recruiter can cancel an accepted interview")
    void cancelsAcceptedInterview() {
        UUID recruiterId = UUID.randomUUID();
        HrInterview h = interview(UUID.randomUUID(), UUID.randomUUID(), recruiterId, "ACCEPTED");
        when(interviewRepository.findByIdAndRecruiterUserId(h.getId(), recruiterId)).thenReturn(Optional.of(h));
        when(interviewRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        UpdateHrInterviewRequest req = UpdateHrInterviewRequest.builder().status("CANCELLED").build();
        HrInterviewDto dto = service.updateInterview(recruiterId, h.getId(), req);

        assertEquals("CANCELLED", dto.getStatus());
    }

    @Test
    @DisplayName("Candidate evaluations list is empty when released but none exist")
    void candidateEvaluationsReleasedButEmpty() {
        UUID candidateId = UUID.randomUUID();
        HrInterview h = interview(UUID.randomUUID(), candidateId, UUID.randomUUID(), "COMPLETED");
        h.setFeedbackReleased(true);
        when(interviewRepository.findByIdAndCandidateUserId(h.getId(), candidateId)).thenReturn(Optional.of(h));
        when(evaluationRepository.findByInterviewId(h.getId())).thenReturn(List.of());

        assertTrue(service.getCandidateEvaluations(candidateId, h.getId()).isEmpty());
    }
}