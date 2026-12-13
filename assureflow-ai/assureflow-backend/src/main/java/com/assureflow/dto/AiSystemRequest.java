package com.assureflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public class AiSystemRequest {

    @NotBlank(message = "System name is required")
    @Size(max = 150, message = "System name must not exceed 150 characters")
    private String systemName;

    @NotBlank(message = "Provider is required")
    @Size(max = 100, message = "Provider must not exceed 100 characters")
    private String provider;

    @NotBlank(message = "Business purpose is required")
    private String businessPurpose;

    @NotBlank(message = "Business owner is required")
    @Size(max = 120, message = "Business owner must not exceed 120 characters")
    private String businessOwner;

    @NotBlank(message = "Data classification is required")
    @Size(max = 50)
    private String dataClassification;

    private String dataProcessed;

    @NotBlank(message = "Risk category is required")
    @Size(max = 30)
    private String riskCategory;

    @NotBlank(message = "Human oversight level is required")
    @Size(max = 100)
    private String humanOversight;

    @NotBlank(message = "Deployment status is required")
    @Size(max = 40)
    private String deploymentStatus;

    @Size(max = 40)
    private String complianceStatus;

    private LocalDate lastReviewDate;

    public String getSystemName() { return systemName; }
    public void setSystemName(String systemName) { this.systemName = systemName; }

    public String getProvider() { return provider; }
    public void setProvider(String provider) { this.provider = provider; }

    public String getBusinessPurpose() { return businessPurpose; }
    public void setBusinessPurpose(String businessPurpose) { this.businessPurpose = businessPurpose; }

    public String getBusinessOwner() { return businessOwner; }
    public void setBusinessOwner(String businessOwner) { this.businessOwner = businessOwner; }

    public String getDataClassification() { return dataClassification; }
    public void setDataClassification(String dataClassification) { this.dataClassification = dataClassification; }

    public String getDataProcessed() { return dataProcessed; }
    public void setDataProcessed(String dataProcessed) { this.dataProcessed = dataProcessed; }

    public String getRiskCategory() { return riskCategory; }
    public void setRiskCategory(String riskCategory) { this.riskCategory = riskCategory; }

    public String getHumanOversight() { return humanOversight; }
    public void setHumanOversight(String humanOversight) { this.humanOversight = humanOversight; }

    public String getDeploymentStatus() { return deploymentStatus; }
    public void setDeploymentStatus(String deploymentStatus) { this.deploymentStatus = deploymentStatus; }

    public String getComplianceStatus() { return complianceStatus; }
    public void setComplianceStatus(String complianceStatus) { this.complianceStatus = complianceStatus; }

    public LocalDate getLastReviewDate() { return lastReviewDate; }
    public void setLastReviewDate(LocalDate lastReviewDate) { this.lastReviewDate = lastReviewDate; }
}
