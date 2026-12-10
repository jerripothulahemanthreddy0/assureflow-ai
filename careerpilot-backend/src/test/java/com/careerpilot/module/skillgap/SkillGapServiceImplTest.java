package com.careerpilot.module.skillgap;

import com.careerpilot.common.exception.ResourceNotFoundException;
import com.careerpilot.module.application.entity.JobApplication;
import com.careerpilot.module.application.repository.JobApplicationRepository;
import com.careerpilot.module.skillgap.dto.AnalyzeJobRequest;
import com.careerpilot.module.skillgap.dto.SkillGapReportResponse;
import com.careerpilot.module.skillgap.engine.SkillGapAnalyzerEngine;
import com.careerpilot.module.skillgap.entity.SkillAnalysis;
import com.careerpilot.module.skillgap.repository.SkillAnalysisRepository;
import com.careerpilot.module.skillgap.service.SkillGapServiceImpl;
import com.careerpilot.module.user.entity.User;
import com.careerpilot.module.user.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SkillGapServiceImplTest {

    private static final String JOB_DESCRIPTION = "We need Java, Spring Boot and SQL skills.";

    @Mock
    private SkillAnalysisRepository analysisRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private SkillGapAnalyzerEngine analyzerEngine;

    @Mock
    private JobApplicationRepository applicationRepository;

    @InjectMocks
    private SkillGapServiceImpl skillGapService;

    private User user(UUID userId) {
        return User.builder()
                .id(userId)
                .email("owner@example.com")
                .password("encoded")
                .fullName("Owner")
                .skills(new java.util.ArrayList<>())
                .build();
    }

    private SkillGapAnalyzerEngine.AnalysisResult analysisResult() {
        return new SkillGapAnalyzerEngine.AnalysisResult(
                Set.of("Java", "Spring Boot"),
                Set.of("Java"),
                Set.of("Spring Boot"),
                50.0);
    }

    private SkillAnalysis savedEntity(UUID userId, UUID applicationId) {
        return SkillAnalysis.builder()
                .id(UUID.randomUUID())
                .userId(userId)
                .applicationId(applicationId)
                .jobTitle("Engineer")
                .companyName("Acme")
                .rawJobDescription(JOB_DESCRIPTION)
                .matchPercentage(50.0)
                .matchedSkills(new java.util.ArrayList<>(Set.of("Java")))
                .missingSkills(new java.util.ArrayList<>(Set.of("Spring Boot")))
                .totalExtractedSkills(new java.util.ArrayList<>(Set.of("Java", "Spring Boot")))
                .build();
    }

    @Test
    @DisplayName("Rejects analysis when applicationId belongs to another user")
    void rejectsForeignApplicationId() {
        UUID userId = UUID.randomUUID();
        UUID otherUsersApplicationId = UUID.randomUUID();

        when(userRepository.findById(userId)).thenReturn(Optional.of(user(userId)));
        when(applicationRepository.findByIdAndUserId(otherUsersApplicationId, userId)).thenReturn(Optional.empty());

        AnalyzeJobRequest request = AnalyzeJobRequest.builder()
                .jobDescription(JOB_DESCRIPTION)
                .applicationId(otherUsersApplicationId)
                .build();

        assertThrows(ResourceNotFoundException.class,
                () -> skillGapService.analyzeJobDescription(userId, request));

        verify(analysisRepository, never()).save(any());
    }

    @Test
    @DisplayName("Accepts analysis when applicationId belongs to the caller")
    void acceptsOwnApplicationId() {
        UUID userId = UUID.randomUUID();
        UUID applicationId = UUID.randomUUID();

        when(userRepository.findById(userId)).thenReturn(Optional.of(user(userId)));
        when(applicationRepository.findByIdAndUserId(applicationId, userId))
                .thenReturn(Optional.of(JobApplication.builder().build()));
        when(analyzerEngine.analyze(eq(JOB_DESCRIPTION), any())).thenReturn(analysisResult());
        when(analysisRepository.save(any())).thenAnswer(inv -> savedEntity(userId, applicationId));

        AnalyzeJobRequest request = AnalyzeJobRequest.builder()
                .jobDescription(JOB_DESCRIPTION)
                .applicationId(applicationId)
                .build();

        SkillGapReportResponse response = skillGapService.analyzeJobDescription(userId, request);

        assertEquals(applicationId, response.getApplicationId());
        verify(analysisRepository).save(any());
    }

    @Test
    @DisplayName("Preserves existing behavior when applicationId is null")
    void preservesBehaviorWhenApplicationIdNull() {
        UUID userId = UUID.randomUUID();

        when(userRepository.findById(userId)).thenReturn(Optional.of(user(userId)));
        when(analyzerEngine.analyze(eq(JOB_DESCRIPTION), any())).thenReturn(analysisResult());
        when(analysisRepository.save(any())).thenAnswer(inv -> savedEntity(userId, null));

        AnalyzeJobRequest request = AnalyzeJobRequest.builder()
                .jobDescription(JOB_DESCRIPTION)
                .build();

        SkillGapReportResponse response = skillGapService.analyzeJobDescription(userId, request);

        assertEquals(null, response.getApplicationId());
        verify(applicationRepository, never()).findByIdAndUserId(any(), any());
        verify(analysisRepository).save(any());
    }
}