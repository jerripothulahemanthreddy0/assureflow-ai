package com.careerpilot.module.skillgap.service;

import com.careerpilot.common.exception.ResourceNotFoundException;
import com.careerpilot.module.application.repository.JobApplicationRepository;
import com.careerpilot.module.skillgap.dto.AnalyzeJobRequest;
import com.careerpilot.module.skillgap.dto.SkillGapReportResponse;
import com.careerpilot.module.skillgap.engine.SkillGapAnalyzerEngine;
import com.careerpilot.module.skillgap.entity.SkillAnalysis;
import com.careerpilot.module.skillgap.repository.SkillAnalysisRepository;
import com.careerpilot.module.user.entity.User;
import com.careerpilot.module.user.entity.UserSkill;
import com.careerpilot.module.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SkillGapServiceImpl implements SkillGapService {

    private final SkillAnalysisRepository analysisRepository;
    private final UserRepository userRepository;
    private final SkillGapAnalyzerEngine analyzerEngine;
    private final JobApplicationRepository applicationRepository;

    @Override
    @Transactional
    public SkillGapReportResponse analyzeJobDescription(UUID userId, AnalyzeJobRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        if (request.getApplicationId() != null
                && applicationRepository.findByIdAndUserId(request.getApplicationId(), userId).isEmpty()) {
            throw new ResourceNotFoundException("Application not found with id: " + request.getApplicationId());
        }

        List<String> userSkillNames = user.getSkills().stream()
                .map(UserSkill::getSkillName)
                .collect(Collectors.toList());

        SkillGapAnalyzerEngine.AnalysisResult result = analyzerEngine.analyze(
                request.getJobDescription(), userSkillNames
        );

        SkillAnalysis entity = SkillAnalysis.builder()
                .userId(userId)
                .applicationId(request.getApplicationId())
                .jobTitle(request.getJobTitle())
                .companyName(request.getCompanyName())
                .rawJobDescription(request.getJobDescription())
                .matchPercentage(result.matchPercentage())
                .matchedSkills(new ArrayList<>(result.matchedSkills()))
                .missingSkills(new ArrayList<>(result.missingSkills()))
                .totalExtractedSkills(new ArrayList<>(result.extractedRequiredSkills()))
                .build();

        SkillAnalysis saved = analysisRepository.save(entity);

        return mapToResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SkillGapReportResponse> getAnalysisHistory(UUID userId) {
        return analysisRepository.findByUserIdOrderByAnalyzedAtDesc(userId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public SkillGapReportResponse getAnalysisById(UUID userId, UUID analysisId) {
        SkillAnalysis analysis = analysisRepository.findByIdAndUserId(analysisId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Analysis not found with id: " + analysisId));

        return mapToResponse(analysis);
    }

    private SkillGapReportResponse mapToResponse(SkillAnalysis a) {
        return SkillGapReportResponse.builder()
                .id(a.getId())
                .applicationId(a.getApplicationId())
                .jobTitle(a.getJobTitle())
                .companyName(a.getCompanyName())
                .matchPercentage(a.getMatchPercentage())
                .matchedCount(a.getMatchedSkills() != null ? a.getMatchedSkills().size() : 0)
                .totalRequiredCount(a.getTotalExtractedSkills() != null ? a.getTotalExtractedSkills().size() : 0)
                .matchedSkills(a.getMatchedSkills())
                .missingSkills(a.getMissingSkills())
                .totalExtractedSkills(a.getTotalExtractedSkills())
                .analyzedAt(a.getAnalyzedAt())
                .build();
    }
}
