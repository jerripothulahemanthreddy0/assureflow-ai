package com.assureflow.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class RiskRegisterResponse {

    private Long id;
    private String riskTitle;
    private String description;
    private Long aiSystemId;
    private String aiSystemName;
    private String riskCategory;
    private String severity;
    private String owner;
    private String mitigationPlan;
    private String status;
    private LocalDate identifiedDate;
    private LocalDate dueDate;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getRiskTitle() { return riskTitle; }
    public void setRiskTitle(String riskTitle) { this.riskTitle = riskTitle; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Long getAiSystemId() { return aiSystemId; }
    public void setAiSystemId(Long aiSystemId) { this.aiSystemId = aiSystemId; }

    public String getAiSystemName() { return aiSystemName; }
    public void setAiSystemName(String aiSystemName) { this.aiSystemName = aiSystemName; }

    public String getRiskCategory() { return riskCategory; }
    public void setRiskCategory(String riskCategory) { this.riskCategory = riskCategory; }

    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }

    public String getOwner() { return owner; }
    public void setOwner(String owner) { this.owner = owner; }

    public String getMitigationPlan() { return mitigationPlan; }
    public void setMitigationPlan(String mitigationPlan) { this.mitigationPlan = mitigationPlan; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDate getIdentifiedDate() { return identifiedDate; }
    public void setIdentifiedDate(LocalDate identifiedDate) { this.identifiedDate = identifiedDate; }

    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
