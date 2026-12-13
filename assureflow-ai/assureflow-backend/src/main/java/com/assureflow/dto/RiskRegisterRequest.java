package com.assureflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public class RiskRegisterRequest {

    @NotBlank(message = "Risk title is required")
    @Size(max = 200, message = "Risk title must not exceed 200 characters")
    private String riskTitle;

    private String description;

    private Long aiSystemId;

    @NotBlank(message = "Risk category is required")
    @Size(max = 60, message = "Risk category must not exceed 60 characters")
    private String riskCategory;

    @NotBlank(message = "Severity is required")
    @Pattern(regexp = "LOW|MEDIUM|HIGH|CRITICAL", message = "Severity must be LOW, MEDIUM, HIGH, or CRITICAL")
    private String severity;

    @NotBlank(message = "Risk owner is required")
    @Size(max = 100, message = "Risk owner must not exceed 100 characters")
    private String owner;

    private String mitigationPlan;

    @NotBlank(message = "Status is required")
    @Pattern(regexp = "OPEN|IN_PROGRESS|MITIGATED|CLOSED", message = "Status must be OPEN, IN_PROGRESS, MITIGATED, or CLOSED")
    private String status;

    private LocalDate identifiedDate;
    private LocalDate dueDate;

    public String getRiskTitle() { return riskTitle; }
    public void setRiskTitle(String riskTitle) { this.riskTitle = riskTitle; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Long getAiSystemId() { return aiSystemId; }
    public void setAiSystemId(Long aiSystemId) { this.aiSystemId = aiSystemId; }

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
}
