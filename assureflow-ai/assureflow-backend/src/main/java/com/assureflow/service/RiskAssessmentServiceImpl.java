package com.assureflow.service;

import com.assureflow.dto.RiskAssessmentRequest;
import com.assureflow.dto.RiskAssessmentResponse;
import com.assureflow.dto.RiskAssessmentResponse.CategoryBreakdown;
import com.assureflow.dto.RiskAssessmentReviewRequest;
import com.assureflow.entity.AiSystem;
import com.assureflow.entity.RiskAssessment;
import com.assureflow.exception.ResourceNotFoundException;
import com.assureflow.repository.AiSystemRepository;
import com.assureflow.repository.RiskAssessmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class RiskAssessmentServiceImpl implements RiskAssessmentService {

    private final RiskAssessmentRepository riskAssessmentRepository;
    private final AiSystemRepository aiSystemRepository;
    private final RiskScoringService riskScoringService;

    public RiskAssessmentServiceImpl(
            RiskAssessmentRepository riskAssessmentRepository,
            AiSystemRepository aiSystemRepository,
            RiskScoringService riskScoringService) {
        this.riskAssessmentRepository = riskAssessmentRepository;
        this.aiSystemRepository = aiSystemRepository;
        this.riskScoringService = riskScoringService;
    }

    @Override
    @Transactional(readOnly = true)
    public List<RiskAssessmentResponse> getAllAssessments() {
        return riskAssessmentRepository.findAllByOrderByAssessedAtDesc()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public RiskAssessmentResponse getAssessmentById(Long id) {
        RiskAssessment assessment = riskAssessmentRepository.findWithAiSystemById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Risk assessment not found with id: " + id));
        return mapToResponse(assessment);
    }

    @Override
    @Transactional(readOnly = true)
    public List<RiskAssessmentResponse> getAssessmentsByAiSystemId(Long aiSystemId) {
        if (!aiSystemRepository.existsById(aiSystemId)) {
            throw new ResourceNotFoundException("AI System not found with id: " + aiSystemId);
        }
        return riskAssessmentRepository.findByAiSystemIdOrderByAssessedAtDesc(aiSystemId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public RiskAssessmentResponse createAssessment(RiskAssessmentRequest request) {
        AiSystem aiSystem = aiSystemRepository.findById(request.getAiSystemId())
                .orElseThrow(() -> new ResourceNotFoundException("AI System not found with id: " + request.getAiSystemId()));

        RiskAssessment assessment = new RiskAssessment();
        assessment.setAiSystem(aiSystem);
        assessment.setAssessmentStatus("PENDING_REVIEW");
        applyScoresAndCalculate(assessment, aiSystem, request);

        RiskAssessment saved = riskAssessmentRepository.save(assessment);
        return mapToResponse(saved);
    }

    @Override
    @Transactional
    public RiskAssessmentResponse updateAssessment(Long id, RiskAssessmentRequest request) {
        RiskAssessment assessment = riskAssessmentRepository.findWithAiSystemById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Risk assessment not found with id: " + id));

        AiSystem aiSystem = aiSystemRepository.findById(request.getAiSystemId())
                .orElseThrow(() -> new ResourceNotFoundException("AI System not found with id: " + request.getAiSystemId()));

        assessment.setAiSystem(aiSystem);
        // Re-scoring resets review state so updated scores undergo fresh human review
        assessment.setAssessmentStatus("PENDING_REVIEW");
        assessment.setReviewedBy(null);
        assessment.setReviewerComments(null);
        assessment.setReviewedAt(null);
        applyScoresAndCalculate(assessment, aiSystem, request);

        RiskAssessment updated = riskAssessmentRepository.save(assessment);
        return mapToResponse(updated);
    }

    @Override
    @Transactional
    public RiskAssessmentResponse reviewAssessment(Long id, RiskAssessmentReviewRequest request) {
        RiskAssessment assessment = riskAssessmentRepository.findWithAiSystemById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Risk assessment not found with id: " + id));

        String decision = request.getDecision().trim().toUpperCase();
        assessment.setReviewedBy(request.getReviewedBy().trim());
        assessment.setReviewerComments(request.getReviewerComments().trim());
        assessment.setAssessmentStatus(decision);
        assessment.setReviewedAt(LocalDateTime.now());

        RiskAssessment reviewed = riskAssessmentRepository.save(assessment);
        return mapToResponse(reviewed);
    }

    private void applyScoresAndCalculate(RiskAssessment assessment, AiSystem aiSystem, RiskAssessmentRequest request) {
        String systemName = StringUtils.hasText(aiSystem.getSystemName()) ? aiSystem.getSystemName() : aiSystem.getName();
        String title = StringUtils.hasText(request.getAssessmentTitle())
                ? request.getAssessmentTitle().trim()
                : "Risk Assessment — " + systemName;
        assessment.setAssessmentTitle(title.length() > 200 ? title.substring(0, 200) : title);

        int privacy = request.getPrivacyScore();
        int security = request.getSecurityScore();
        int bias = request.getBiasScore();
        int hallucination = request.getHallucinationScore();
        int thirdParty = request.getThirdPartyScore();

        assessment.setPrivacyScore(privacy);
        assessment.setSecurityScore(security);
        assessment.setBiasScore(bias);
        assessment.setHallucinationScore(hallucination);
        assessment.setThirdPartyScore(thirdParty);

        assessment.setPrivacyNotes(trimOrNull(request.getPrivacyNotes()));
        assessment.setSecurityNotes(trimOrNull(request.getSecurityNotes()));
        assessment.setBiasNotes(trimOrNull(request.getBiasNotes()));
        assessment.setHallucinationNotes(trimOrNull(request.getHallucinationNotes()));
        assessment.setThirdPartyNotes(trimOrNull(request.getThirdPartyNotes()));

        double total = riskScoringService.calculateTotalRiskScore(privacy, security, bias, hallucination, thirdParty);
        String severity = riskScoringService.classifySeverity(total);
        String recommendations = riskScoringService.generateMitigationRecommendations(
                privacy, security, bias, hallucination, thirdParty);

        assessment.setTotalRiskScore(total);
        assessment.setRiskScore((int) Math.round(total));
        assessment.setRiskSeverity(severity);
        assessment.setMitigationRecommendations(recommendations);
    }

    private RiskAssessmentResponse mapToResponse(RiskAssessment a) {
        RiskAssessmentResponse dto = new RiskAssessmentResponse();
        dto.setId(a.getId());

        AiSystem sys = a.getAiSystem();
        if (sys != null) {
            dto.setAiSystemId(sys.getId());
            dto.setAiSystemName(StringUtils.hasText(sys.getSystemName()) ? sys.getSystemName() : sys.getName());
            dto.setAiSystemProvider(sys.getProvider());
        }

        dto.setAssessmentTitle(a.getAssessmentTitle());
        dto.setPrivacyScore(a.getPrivacyScore());
        dto.setSecurityScore(a.getSecurityScore());
        dto.setBiasScore(a.getBiasScore());
        dto.setHallucinationScore(a.getHallucinationScore());
        dto.setThirdPartyScore(a.getThirdPartyScore());

        dto.setPrivacyNotes(a.getPrivacyNotes());
        dto.setSecurityNotes(a.getSecurityNotes());
        dto.setBiasNotes(a.getBiasNotes());
        dto.setHallucinationNotes(a.getHallucinationNotes());
        dto.setThirdPartyNotes(a.getThirdPartyNotes());

        dto.setTotalRiskScore(a.getTotalRiskScore());
        dto.setRiskSeverity(a.getRiskSeverity());
        dto.setMitigationRecommendations(a.getMitigationRecommendations());

        dto.setCategoryBreakdown(List.of(
                buildBreakdown("Privacy", a.getPrivacyScore(), RiskScoringService.PRIVACY_WEIGHT),
                buildBreakdown("Security", a.getSecurityScore(), RiskScoringService.SECURITY_WEIGHT),
                buildBreakdown("Bias & Fairness", a.getBiasScore(), RiskScoringService.BIAS_WEIGHT),
                buildBreakdown("Hallucination", a.getHallucinationScore(), RiskScoringService.HALLUCINATION_WEIGHT),
                buildBreakdown("Third-Party Risk", a.getThirdPartyScore(), RiskScoringService.THIRD_PARTY_WEIGHT)
        ));

        dto.setAssessmentStatus(a.getAssessmentStatus());
        dto.setReviewerComments(a.getReviewerComments());
        dto.setReviewedBy(a.getReviewedBy());
        dto.setAssessedAt(a.getAssessedAt());
        dto.setReviewedAt(a.getReviewedAt());
        return dto;
    }

    private CategoryBreakdown buildBreakdown(String name, Integer score, double weight) {
        int s = score != null ? score : 0;
        double weighted = BigDecimal.valueOf((s / 5.0) * weight).setScale(2, RoundingMode.HALF_UP).doubleValue();
        return new CategoryBreakdown(name, s, weight, weighted);
    }

    private String trimOrNull(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }
}
