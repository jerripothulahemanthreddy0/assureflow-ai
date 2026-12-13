package com.assureflow.dto;

import java.time.LocalDateTime;
import java.util.List;

public class RiskAssessmentResponse {

    private Long id;
    private Long aiSystemId;
    private String aiSystemName;
    private String aiSystemProvider;
    private String assessmentTitle;

    private Integer privacyScore;
    private Integer securityScore;
    private Integer biasScore;
    private Integer hallucinationScore;
    private Integer thirdPartyScore;

    private String privacyNotes;
    private String securityNotes;
    private String biasNotes;
    private String hallucinationNotes;
    private String thirdPartyNotes;

    private Double totalRiskScore;
    private String riskSeverity;
    private String mitigationRecommendations;
    private List<CategoryBreakdown> categoryBreakdown;

    private String assessmentStatus;
    private String reviewerComments;
    private String reviewedBy;
    private LocalDateTime assessedAt;
    private LocalDateTime reviewedAt;

    public static class CategoryBreakdown {
        private String category;
        private int score;
        private double weightPercent;
        private double weightedScore;

        public CategoryBreakdown() {
        }

        public CategoryBreakdown(String category, int score, double weightPercent, double weightedScore) {
            this.category = category;
            this.score = score;
            this.weightPercent = weightPercent;
            this.weightedScore = weightedScore;
        }

        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }

        public int getScore() { return score; }
        public void setScore(int score) { this.score = score; }

        public double getWeightPercent() { return weightPercent; }
        public void setWeightPercent(double weightPercent) { this.weightPercent = weightPercent; }

        public double getWeightedScore() { return weightedScore; }
        public void setWeightedScore(double weightedScore) { this.weightedScore = weightedScore; }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getAiSystemId() { return aiSystemId; }
    public void setAiSystemId(Long aiSystemId) { this.aiSystemId = aiSystemId; }

    public String getAiSystemName() { return aiSystemName; }
    public void setAiSystemName(String aiSystemName) { this.aiSystemName = aiSystemName; }

    public String getAiSystemProvider() { return aiSystemProvider; }
    public void setAiSystemProvider(String aiSystemProvider) { this.aiSystemProvider = aiSystemProvider; }

    public String getAssessmentTitle() { return assessmentTitle; }
    public void setAssessmentTitle(String assessmentTitle) { this.assessmentTitle = assessmentTitle; }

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

    public List<CategoryBreakdown> getCategoryBreakdown() { return categoryBreakdown; }
    public void setCategoryBreakdown(List<CategoryBreakdown> categoryBreakdown) { this.categoryBreakdown = categoryBreakdown; }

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
