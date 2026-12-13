package com.assureflow.dto;

import java.time.LocalDateTime;
import java.util.List;

public class PolicyDocumentResponse {

    private Long id;
    private String policyTitle;
    private String originalFileName;
    private String storedFileName;
    private String contentType;
    private Long fileSizeBytes;
    private Integer pageCount;
    private Boolean ocrRequired;
    private String analysisStatus;
    private String analysisMode;
    private String analysisSummary;
    private List<PolicyFindingDto> findings;
    private Integer missingControlsCount;
    private String reviewStatus;
    private String reviewedBy;
    private String reviewerComments;
    private LocalDateTime uploadedAt;
    private LocalDateTime analyzedAt;
    private LocalDateTime reviewedAt;
    private LocalDateTime updatedAt;
    private String textPreview;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getPolicyTitle() { return policyTitle; }
    public void setPolicyTitle(String policyTitle) { this.policyTitle = policyTitle; }

    public String getOriginalFileName() { return originalFileName; }
    public void setOriginalFileName(String originalFileName) { this.originalFileName = originalFileName; }

    public String getStoredFileName() { return storedFileName; }
    public void setStoredFileName(String storedFileName) { this.storedFileName = storedFileName; }

    public String getContentType() { return contentType; }
    public void setContentType(String contentType) { this.contentType = contentType; }

    public Long getFileSizeBytes() { return fileSizeBytes; }
    public void setFileSizeBytes(Long fileSizeBytes) { this.fileSizeBytes = fileSizeBytes; }

    public Integer getPageCount() { return pageCount; }
    public void setPageCount(Integer pageCount) { this.pageCount = pageCount; }

    public Boolean getOcrRequired() { return ocrRequired; }
    public void setOcrRequired(Boolean ocrRequired) { this.ocrRequired = ocrRequired; }

    public String getAnalysisStatus() { return analysisStatus; }
    public void setAnalysisStatus(String analysisStatus) { this.analysisStatus = analysisStatus; }

    public String getAnalysisMode() { return analysisMode; }
    public void setAnalysisMode(String analysisMode) { this.analysisMode = analysisMode; }

    public String getAnalysisSummary() { return analysisSummary; }
    public void setAnalysisSummary(String analysisSummary) { this.analysisSummary = analysisSummary; }

    public List<PolicyFindingDto> getFindings() { return findings; }
    public void setFindings(List<PolicyFindingDto> findings) { this.findings = findings; }

    public Integer getMissingControlsCount() { return missingControlsCount; }
    public void setMissingControlsCount(Integer missingControlsCount) { this.missingControlsCount = missingControlsCount; }

    public String getReviewStatus() { return reviewStatus; }
    public void setReviewStatus(String reviewStatus) { this.reviewStatus = reviewStatus; }

    public String getReviewedBy() { return reviewedBy; }
    public void setReviewedBy(String reviewedBy) { this.reviewedBy = reviewedBy; }

    public String getReviewerComments() { return reviewerComments; }
    public void setReviewerComments(String reviewerComments) { this.reviewerComments = reviewerComments; }

    public LocalDateTime getUploadedAt() { return uploadedAt; }
    public void setUploadedAt(LocalDateTime uploadedAt) { this.uploadedAt = uploadedAt; }

    public LocalDateTime getAnalyzedAt() { return analyzedAt; }
    public void setAnalyzedAt(LocalDateTime analyzedAt) { this.analyzedAt = analyzedAt; }

    public LocalDateTime getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(LocalDateTime reviewedAt) { this.reviewedAt = reviewedAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public String getTextPreview() { return textPreview; }
    public void setTextPreview(String textPreview) { this.textPreview = textPreview; }
}
