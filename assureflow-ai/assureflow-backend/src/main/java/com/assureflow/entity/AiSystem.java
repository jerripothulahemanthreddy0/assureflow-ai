package com.assureflow.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "ai_systems")
public class AiSystem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "system_name", nullable = false, length = 150)
    private String systemName;

    @Column(name = "name", nullable = false, length = 150)
    private String name;

    @Column(nullable = false, length = 100)
    private String provider;

    @Column(name = "business_purpose", nullable = false, columnDefinition = "TEXT")
    private String businessPurpose;

    @Column(name = "business_owner", nullable = false, length = 120)
    private String businessOwner;

    @Column(name = "owner_department", nullable = false, length = 120)
    private String ownerDepartment;

    @Column(name = "data_classification", nullable = false, length = 50)
    private String dataClassification;

    @Column(name = "data_processed", columnDefinition = "TEXT")
    private String dataProcessed;

    @Column(name = "risk_category", nullable = false, length = 30)
    private String riskCategory;

    @Column(name = "risk_tier", nullable = false, length = 30)
    private String riskTier;

    @Column(name = "human_oversight", nullable = false, length = 100)
    private String humanOversight;

    @Column(name = "deployment_status", nullable = false, length = 40)
    private String deploymentStatus;

    @Column(name = "compliance_status", nullable = false, length = 40)
    private String complianceStatus = "NOT_ASSESSED";

    @Column(name = "last_review_date")
    private LocalDate lastReviewDate;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
        syncLegacyColumns();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
        syncLegacyColumns();
    }

    private void syncLegacyColumns() {
        if (this.systemName != null && !this.systemName.isBlank()) {
            this.name = this.systemName;
        } else if (this.name != null && !this.name.isBlank()) {
            this.systemName = this.name;
        }

        if (this.businessOwner != null && !this.businessOwner.isBlank()) {
            this.ownerDepartment = this.businessOwner;
        } else if (this.ownerDepartment != null && !this.ownerDepartment.isBlank()) {
            this.businessOwner = this.ownerDepartment;
        }

        if (this.riskCategory != null && !this.riskCategory.isBlank()) {
            this.riskTier = this.riskCategory;
        } else if (this.riskTier != null && !this.riskTier.isBlank()) {
            this.riskCategory = this.riskTier;
        }

        if (this.complianceStatus == null || this.complianceStatus.isBlank()) {
            this.complianceStatus = "NOT_ASSESSED";
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSystemName() { return systemName; }
    public void setSystemName(String systemName) { this.systemName = systemName; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getProvider() { return provider; }
    public void setProvider(String provider) { this.provider = provider; }

    public String getBusinessPurpose() { return businessPurpose; }
    public void setBusinessPurpose(String businessPurpose) { this.businessPurpose = businessPurpose; }

    public String getBusinessOwner() { return businessOwner; }
    public void setBusinessOwner(String businessOwner) { this.businessOwner = businessOwner; }

    public String getOwnerDepartment() { return ownerDepartment; }
    public void setOwnerDepartment(String ownerDepartment) { this.ownerDepartment = ownerDepartment; }

    public String getDataClassification() { return dataClassification; }
    public void setDataClassification(String dataClassification) { this.dataClassification = dataClassification; }

    public String getDataProcessed() { return dataProcessed; }
    public void setDataProcessed(String dataProcessed) { this.dataProcessed = dataProcessed; }

    public String getRiskCategory() { return riskCategory; }
    public void setRiskCategory(String riskCategory) { this.riskCategory = riskCategory; }

    public String getRiskTier() { return riskTier; }
    public void setRiskTier(String riskTier) { this.riskTier = riskTier; }

    public String getHumanOversight() { return humanOversight; }
    public void setHumanOversight(String humanOversight) { this.humanOversight = humanOversight; }

    public String getDeploymentStatus() { return deploymentStatus; }
    public void setDeploymentStatus(String deploymentStatus) { this.deploymentStatus = deploymentStatus; }

    public String getComplianceStatus() { return complianceStatus; }
    public void setComplianceStatus(String complianceStatus) { this.complianceStatus = complianceStatus; }

    public LocalDate getLastReviewDate() { return lastReviewDate; }
    public void setLastReviewDate(LocalDate lastReviewDate) { this.lastReviewDate = lastReviewDate; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
