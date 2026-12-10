package com.careerpilot.module.resume.service;

import com.careerpilot.common.exception.ResourceNotFoundException;
import com.careerpilot.module.resume.dto.CreateResumeRequest;
import com.careerpilot.module.resume.dto.ResumeDto;
import com.careerpilot.module.resume.dto.ResumeMatchRequest;
import com.careerpilot.module.resume.dto.ResumeMatchResultDto;
import com.careerpilot.module.resume.entity.Resume;
import com.careerpilot.module.resume.repository.ResumeRepository;
import com.careerpilot.module.skillgap.engine.SkillGapAnalyzerEngine;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ResumeServiceImpl implements ResumeService {

    private final ResumeRepository resumeRepository;
    private final SkillGapAnalyzerEngine skillGapAnalyzerEngine;

    @Override
    @Transactional(readOnly = true)
    public List<ResumeDto> getResumes(UUID userId) {
        return resumeRepository.findByUserIdOrderByUpdatedAtDesc(userId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public ResumeDto getResumeById(UUID userId, UUID id) {
        Resume resume = resumeRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found with id: " + id));
        return mapToDto(resume);
    }

    @Override
    @Transactional
    public ResumeDto createResume(UUID userId, CreateResumeRequest request) {
        boolean isFirst = resumeRepository.findByUserIdOrderByUpdatedAtDesc(userId).isEmpty();
        boolean setAsDefault = isFirst || Boolean.TRUE.equals(request.getIsDefault());

        if (setAsDefault) {
            unsetPreviousDefaults(userId);
        }

        Resume resume = Resume.builder()
                .userId(userId)
                .title(request.getTitle().trim())
                .targetRole(request.getTargetRole())
                .versionName(StringUtils.hasText(request.getVersionName()) ? request.getVersionName().trim() : "v1.0")
                .summary(request.getSummary())
                .skillsList(request.getSkillsList())
                .experienceText(request.getExperienceText())
                .educationText(request.getEducationText())
                .isDefault(setAsDefault)
                .build();

        Resume saved = resumeRepository.save(resume);
        return mapToDto(saved);
    }

    @Override
    @Transactional
    public ResumeDto updateResume(UUID userId, UUID id, CreateResumeRequest request) {
        Resume resume = resumeRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found with id: " + id));

        if (Boolean.TRUE.equals(request.getIsDefault()) && !resume.isDefault()) {
            unsetPreviousDefaults(userId);
            resume.setDefault(true);
        }

        resume.setTitle(request.getTitle().trim());
        if (request.getTargetRole() != null) resume.setTargetRole(request.getTargetRole());
        if (request.getVersionName() != null) resume.setVersionName(request.getVersionName().trim());
        if (request.getSummary() != null) resume.setSummary(request.getSummary());
        if (request.getSkillsList() != null) resume.setSkillsList(request.getSkillsList());
        if (request.getExperienceText() != null) resume.setExperienceText(request.getExperienceText());
        if (request.getEducationText() != null) resume.setEducationText(request.getEducationText());

        Resume updated = resumeRepository.save(resume);
        return mapToDto(updated);
    }

    @Override
    @Transactional
    public void deleteResume(UUID userId, UUID id) {
        Resume resume = resumeRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found with id: " + id));
        resumeRepository.delete(resume);
    }

    @Override
    @Transactional
    public ResumeDto setDefaultResume(UUID userId, UUID id) {
        Resume target = resumeRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found with id: " + id));

        unsetPreviousDefaults(userId);
        target.setDefault(true);
        Resume updated = resumeRepository.save(target);
        return mapToDto(updated);
    }

    @Override
    @Transactional(readOnly = true)
    public ResumeMatchResultDto matchResumeToJob(UUID userId, ResumeMatchRequest request) {
        String resumeContent = "";
        List<String> resumeSkills = new ArrayList<>();

        if (request.getResumeId() != null) {
            Resume resume = resumeRepository.findByIdAndUserId(request.getResumeId(), userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Resume not found with id: " + request.getResumeId()));

            StringBuilder sb = new StringBuilder();
            if (StringUtils.hasText(resume.getSummary())) sb.append(resume.getSummary()).append(" ");
            if (StringUtils.hasText(resume.getExperienceText())) sb.append(resume.getExperienceText()).append(" ");
            if (StringUtils.hasText(resume.getEducationText())) sb.append(resume.getEducationText()).append(" ");
            if (StringUtils.hasText(resume.getSkillsList())) {
                sb.append(resume.getSkillsList()).append(" ");
                String[] parts = resume.getSkillsList().split("[,;|/]");
                for (String p : parts) {
                    if (StringUtils.hasText(p)) resumeSkills.add(p.trim());
                }
            }
            resumeContent = sb.toString();
        } else if (StringUtils.hasText(request.getCustomResumeText())) {
            resumeContent = request.getCustomResumeText();
        }

        // Also extract any skills from the resume text using analyzer engine
        SkillGapAnalyzerEngine.AnalysisResult resumeExtracted = skillGapAnalyzerEngine.analyze(resumeContent, Collections.emptyList());
        for (String s : resumeExtracted.extractedRequiredSkills()) {
            if (!resumeSkills.contains(s)) {
                resumeSkills.add(s);
            }
        }

        // Now run match against the target job description
        SkillGapAnalyzerEngine.AnalysisResult jobMatch = skillGapAnalyzerEngine.analyze(request.getJobDescription(), resumeSkills);

        List<String> matched = new ArrayList<>(jobMatch.matchedSkills());
        List<String> missing = new ArrayList<>(jobMatch.missingSkills());
        List<String> totalReq = new ArrayList<>(jobMatch.extractedRequiredSkills());

        double skillPercent = jobMatch.matchPercentage();
        int overallScore = (int) Math.round(skillPercent);

        List<String> strengths = new ArrayList<>();
        List<String> weaknesses = new ArrayList<>();
        List<String> recommendations = new ArrayList<>();

        if (!matched.isEmpty()) {
            strengths.add("Strong alignment in core technologies: " + String.join(", ", matched.subList(0, Math.min(3, matched.size()))));
        }
        if (resumeContent.length() > 200) {
            strengths.add("Clear professional structure and detailed engineering context provided.");
        }

        if (!missing.isEmpty()) {
            weaknesses.add("Missing competencies required in posting: " + String.join(", ", missing.subList(0, Math.min(3, missing.size()))));
            recommendations.add("Incorporate missing keywords like " + String.join(", ", missing.subList(0, Math.min(2, missing.size()))) + " into project or experience bullet points.");
        } else {
            strengths.add("100% matched against detected job requirements.");
        }

        recommendations.add("Quantify recent engineering achievements with metrics (e.g., latency, user scale, efficiency).");
        if (request.getJobTitle() != null && !request.getJobTitle().isBlank()) {
            recommendations.add("Align resume header with target position title: " + request.getJobTitle());
        }

        String alignment = overallScore >= 75 ? "HIGH" : overallScore >= 50 ? "MODERATE" : "LOW";

        return ResumeMatchResultDto.builder()
                .overallScore(overallScore)
                .skillsMatchPercentage(skillPercent)
                .matchedSkillCount(matched.size())
                .totalRequiredSkillCount(totalReq.size())
                .matchedSkills(matched)
                .missingSkills(missing)
                .detectedKeywords(totalReq)
                .strengths(strengths)
                .weaknesses(weaknesses)
                .actionableRecommendations(recommendations)
                .roleAlignment(alignment)
                .build();
    }

    private void unsetPreviousDefaults(UUID userId) {
        resumeRepository.findByUserIdAndIsDefaultTrue(userId).ifPresent(r -> {
            r.setDefault(false);
            resumeRepository.save(r);
        });
    }

    private ResumeDto mapToDto(Resume r) {
        return ResumeDto.builder()
                .id(r.getId())
                .userId(r.getUserId())
                .title(r.getTitle())
                .targetRole(r.getTargetRole())
                .versionName(r.getVersionName())
                .summary(r.getSummary())
                .skillsList(r.getSkillsList())
                .experienceText(r.getExperienceText())
                .educationText(r.getEducationText())
                .isDefault(r.isDefault())
                .createdAt(r.getCreatedAt())
                .updatedAt(r.getUpdatedAt())
                .build();
    }
}
