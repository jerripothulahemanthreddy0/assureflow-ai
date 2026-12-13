package com.assureflow.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class RiskAssessmentRequest {

    @NotNull(message = "AI system ID is required")
    private Long aiSystemId;

    @Size(max = 200, message = "Assessment title must not exceed 200 characters")
    private String assessmentTitle;

    @NotNull(message = "Privacy score is required")
    @Min(value = 1, message = "Privacy score must be between 1 and 5")
    @Max(value = 5, message = "Privacy score must be between 1 and 5")
    private Integer privacyScore;

    @NotNull(message = "Security score is required")
    @Min(value = 1, message = "Security score must be between 1 and 5")
    @Max(value = 5, message = "Security score must be between 1 and 5")
    private Integer securityScore;

    @NotNull(message = "Bias score is required")
    @Min(value = 1, message = "Bias score must be between 1 and 5")
    @Max(value = 5, message = "Bias score must be between 1 and 5")
    private Integer biasScore;

    @NotNull(message = "Hallucination score is required")
    @Min(value = 1, message = "Hallucination score must be between 1 and 5")
    @Max(value = 5, message = "Hallucination score must be between 1 and 5")
    private Integer hallucinationScore;

    @NotNull(message = "Third-party score is required")
    @Min(value = 1, message = "Third-party score must be between 1 and 5")
    @Max(value = 5, message = "Third-party score must be between 1 and 5")
    private Integer thirdPartyScore;

    private String privacyNotes;
    private String securityNotes;
    private String biasNotes;
    private String hallucinationNotes;
    private String thirdPartyNotes;

    public Long getAiSystemId() { return aiSystemId; }
    public void setAiSystemId(Long aiSystemId) { this.aiSystemId = aiSystemId; }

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
}
