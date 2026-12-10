package com.careerpilot.module.resume;

import com.careerpilot.module.resume.dto.CreateResumeRequest;
import com.careerpilot.module.resume.dto.ResumeDto;
import com.careerpilot.module.resume.dto.ResumeMatchRequest;
import com.careerpilot.module.resume.dto.ResumeMatchResultDto;
import com.careerpilot.module.resume.entity.Resume;
import com.careerpilot.module.resume.repository.ResumeRepository;
import com.careerpilot.module.resume.service.ResumeServiceImpl;
import com.careerpilot.module.skillgap.engine.SkillGapAnalyzerEngine;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ResumeServiceTest {

    @Mock
    private ResumeRepository resumeRepository;

    @Mock
    private SkillGapAnalyzerEngine skillGapAnalyzerEngine;

    @InjectMocks
    private ResumeServiceImpl resumeService;

    @Test
    @DisplayName("Should create first resume as default automatically")
    void testCreateFirstResumeDefault() {
        UUID userId = UUID.randomUUID();
        CreateResumeRequest request = CreateResumeRequest.builder()
                .title("Software Engineer Resume")
                .targetRole("Full Stack")
                .summary("Passionate builder")
                .build();

        Resume saved = Resume.builder()
                .id(UUID.randomUUID())
                .userId(userId)
                .title("Software Engineer Resume")
                .targetRole("Full Stack")
                .versionName("v1.0")
                .summary("Passionate builder")
                .isDefault(true)
                .build();

        when(resumeRepository.findByUserIdOrderByUpdatedAtDesc(userId)).thenReturn(Collections.emptyList());
        when(resumeRepository.save(any(Resume.class))).thenReturn(saved);

        ResumeDto created = resumeService.createResume(userId, request);

        assertNotNull(created);
        assertTrue(created.isDefault());
        assertEquals("Software Engineer Resume", created.getTitle());
    }

    @Test
    @DisplayName("Should fetch resumes for given user")
    void testGetResumes() {
        UUID userId = UUID.randomUUID();
        Resume resume = Resume.builder()
                .id(UUID.randomUUID())
                .userId(userId)
                .title("Backend Resume")
                .isDefault(true)
                .build();

        when(resumeRepository.findByUserIdOrderByUpdatedAtDesc(userId)).thenReturn(List.of(resume));

        List<ResumeDto> list = resumeService.getResumes(userId);

        assertEquals(1, list.size());
        assertEquals("Backend Resume", list.get(0).getTitle());
    }

    @Test
    @DisplayName("Should match resume to job description accurately")
    void testMatchResumeToJob() {
        UUID userId = UUID.randomUUID();
        UUID resumeId = UUID.randomUUID();

        Resume resume = Resume.builder()
                .id(resumeId)
                .userId(userId)
                .title("Full Stack Resume")
                .skillsList("Java, Spring Boot, React")
                .build();

        when(resumeRepository.findByIdAndUserId(resumeId, userId)).thenReturn(Optional.of(resume));

        SkillGapAnalyzerEngine.AnalysisResult resumeSkillsResult = new SkillGapAnalyzerEngine.AnalysisResult(
                Set.of("Java", "Spring Boot", "React"), Set.of(), Set.of(), 0.0
        );

        SkillGapAnalyzerEngine.AnalysisResult matchResult = new SkillGapAnalyzerEngine.AnalysisResult(
                Set.of("Java", "Spring Boot", "Docker"),
                Set.of("Java", "Spring Boot"),
                Set.of("Docker"),
                66.7
        );

        when(skillGapAnalyzerEngine.analyze(anyString(), anyCollection()))
                .thenReturn(resumeSkillsResult)
                .thenReturn(matchResult);

        ResumeMatchRequest matchRequest = ResumeMatchRequest.builder()
                .resumeId(resumeId)
                .jobDescription("Looking for Java, Spring Boot and Docker engineer")
                .jobTitle("Backend Engineer")
                .build();

        ResumeMatchResultDto result = resumeService.matchResumeToJob(userId, matchRequest);

        assertNotNull(result);
        assertEquals(67, result.getOverallScore());
        assertEquals(2, result.getMatchedSkillCount());
        assertTrue(result.getMissingSkills().contains("Docker"));
    }
}
