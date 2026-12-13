package com.assureflow.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "risk_assessments")
public class RiskAssessment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ai_system_id", nullable = false)
    private AiSystem aiSystem;

    // Legacy Phase 1 NOT NULL columns preserved for MySQL backward compatibility
    @Column(name = "assessment_title", nullable = false, length = 200)
    private String assessmentTitle;

    @Column(name = "risk_score", nullable = false)
    private Integer riskScore = 0;

    @Column(name = "status", nullable = false, length = 40)
    private String status = "PENDING_REVIEW";

    // Phase 3 Category Scores (1-5)
    @Column(name = "privacy_score", nullable = false)
    private Integer privacyScore;

    @Column(name = "security_score", nullable = false)
    private Integer securityScore;

    @Column(name = "bias_score", nullable = false)
    private Integer biasScore;

    @Column(name = "hallucination_score", nullable = false)
    private Integer hallucinationScore;

    @Column(name = "third_party_score", nullable = false)
    private Integer thirdPartyScore;

    // Phase 3 Category Notes
    @Column(name = "privacy_notes", columnDefinition = "TEXT")
    private String privacyNotes;

    @Column(name = "security_notes", columnDefinition = "TEXT")
    private String securityNotes;

    @Column(name = "bias_notes", columnDefinition = "TEXT")
    private String biasNotes;

    @Column(name = "hallucination_notes", columnDefinition = "TEXT")
    private String hallucinationNotes;

    @Column(name = "third_party_notes", columnDefinition = "TEXT")
    private String thirdPartyNotes;

    // Server-calculated risk metrics & recommendations
    @Column(name = "total_risk_score", nullable = false)
    private Double totalRiskScore;

    @Column(name = "risk_severity", nullable = false, length = 20)
    private String riskSeverity;

    @Column(name = "mitigation_recommendations", columnDefinition = "TEXT")
    private String mitigationRecommendations;

    // Review workflow fields
    @Column(name = "assessment_status", nullable = false, length = 40)
    private String assessmentStatus = "PENDING_REVIEW";

    @Column(name = "reviewer_comments", columnDefinition = "TEXT")
    private String reviewerComments;

    @Column(name = "reviewed_by", length = 120)
    private String reviewedBy;

    @Column(name = "assessed_at", nullable = false, updatable = false)
    private LocalDateTime assessedAt;

    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;

    @PrePersist
    protected void onCreate() {
        if (this.assessedAt == null) {
            this.assessedAt = LocalDateTime.now();
        }
        syncLegacyFields();
    }

    @PreUpdate
    protected void onUpdate() {
        syncLegacyFields();
    }

    private void syncLegacyFields() {
        if (this.assessmentStatus == null || this.assessmentStatus.isBlank()) {
            this.assessmentStatus = "PENDING_REVIEW";
        }
        this.status = this.assessmentStatus;
        if (this.totalRiskScore != null) {
            this.riskScore = (int) Math.round(this.totalRiskScore);
        } else if (this.riskScore == null) {
            this.riskScore = 0;
        }
        if (this.assessmentTitle == null || this.assessmentTitle.isBlank()) {
            this.assessmentTitle = "AI Risk Assessment";
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public AiSystem getAiSystem() { return aiSystem; }
    public void setAiSystem(AiSystem aiSystem) { this.aiSystem = aiSystem; }

    public String getAssessmentTitle() { return assessmentTitle; }
    public void setAssessmentTitle(String assessmentTitle) { this.assessmentTitle = assessmentTitle; }

    public Integer getRiskScore() { return riskScore; }
    public void setRiskScore(Integer riskScore) { this.riskScore = riskScore; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Integer getPrivacyScore() { return privacyScore; }
    public void setPrivacyScore(Integer privacyScore) { this.privacyScore = privacyScore; }

    public Integer getSecurityScore() { return securityScore; }
    public void setSecurityScore(Integer securityScore) { this.securityScore = securityScore; }

    public Integer getBiasScore() { return biasScore; }
    public void setBiasScore(Integer biasScore) { this.biasScore = biasScore; }

    public Integer getHallucinationScore() { return hallucinationScore; }
    public void setHallucinationScore(Integer hallucinationScore) { this.hallucinationScore = hallucinationScore; }

    public Integer getThirdPartyScore() { return thirdPartyScore; }
    public void setThirdPartyScore(Integer thirdPartyScore) { this.thirdPartyScore = thirdPartyScore; }

    public String getPrivacyNotes() { return privacyNotes; }
    public void setPrivacyNotes(String privacyNotes) { this.privacyNotes = privacyNotes; }

    public String getSecurityNotes() { return securityNotes; }
    public void setSecurityNotes(String securityNotes) { this.securityNotes = securityNotes; }

    public String getBiasNotes() { return biasNotes; }
    public void setBiasNotes(String biasNotes) { this.biasNotes = biasNotes; }

    public String getHallucinationNotes() { return hallucinationNotes; }
    public void setHallucinationNotes(String hallucinationNotes) { this.hallucinationNotes = hallucinationNotes; }

    public String getThirdPartyNotes() { return thirdPartyNotes; }
    public void setThirdPartyNotes(String thirdPartyNotes) { this.thirdPartyNotes = thirdPartyNotes; }

    public Double getTotalRiskScore() { return totalRiskScore; }
    public void setTotalRiskScore(Double totalRiskScore) { this.totalRiskScore = totalRiskScore; }

    public String getRiskSeverity() { return riskSeverity; }
    public void setRiskSeverity(String riskSeverity) { this.riskSeverity = riskSeverity; }

    public String getMitigationRecommendations() { return mitigationRecommendations; }
    public void setMitigationRecommendations(String mitigationRecommendations) { this.mitigationRecommendations = mitigationRecommendations; }

    public String getAssessmentStatus() { return assessmentStatus; }
    public void setAssessmentStatus(String assessmentStatus) { this.assessmentStatus = assessmentStatus; }

    public String getReviewerComments() { return reviewerComments; }
    public void setReviewerComments(String reviewerComments) { this.reviewerComments = reviewerComments; }

    public String getReviewedBy() { return reviewedBy; }
    public void setReviewedBy(String reviewedBy) { this.reviewedBy = reviewedBy; }

    public LocalDateTime getAssessedAt() { return assessedAt; }
    public void setAssessedAt(LocalDateTime assessedAt) { this.assessedAt = assessedAt; }

    public LocalDateTime getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(LocalDateTime reviewedAt) { this.reviewedAt = reviewedAt; }
}
