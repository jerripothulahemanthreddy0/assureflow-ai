package com.assureflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class RiskAssessmentReviewRequest {

    @NotBlank(message = "Reviewer identity is required")
    @Size(max = 120, message = "Reviewer identity must not exceed 120 characters")
    private String reviewedBy;

    @NotBlank(message = "Review decision is required")
    @Pattern(regexp = "APPROVED|REQUIRES_CHANGES", message = "Decision must be APPROVED or REQUIRES_CHANGES")
    private String decision;

    @NotBlank(message = "Reviewer comments are required")
    private String reviewerComments;

    public String getReviewedBy() { return reviewedBy; }
    public void setReviewedBy(String reviewedBy) { this.reviewedBy = reviewedBy; }

    public String getDecision() { return decision; }
    public void setDecision(String decision) { this.decision = decision; }

    public String getReviewerComments() { return reviewerComments; }
    public void setReviewerComments(String reviewerComments) { this.reviewerComments = reviewerComments; }
}
