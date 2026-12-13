package com.assureflow.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "audit_evidence")
public class AuditEvidence {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ai_system_id", nullable = true)
    private AiSystem aiSystem;

    // Legacy Phase 1 NOT NULL columns preserved for MySQL backward compatibility
    @Column(name = "control_code", nullable = false, length = 60)
    private String controlCode;

    @Column(name = "evidence_title", nullable = false, length = 200)
    private String evidenceTitle;

    @Column(name = "verification_status", nullable = false, length = 40)
    private String verificationStatus;

    @Column(name = "collected_at", nullable = false, updatable = false)
    private LocalDateTime collectedAt;

    // Phase 4 GitHub Audit Evidence columns
    @Column(name = "source_key", nullable = false, unique = true, length = 255)
    private String sourceKey;

    @Column(name = "evidence_type", nullable = false, length = 40)
    private String evidenceType; // PULL_REQUEST, CODE_REVIEW, WORKFLOW_RUN

    @Column(name = "source_platform", nullable = false, length = 40)
    private String sourcePlatform = "GITHUB";

    @Column(name = "repository_owner", nullable = false, length = 100)
    private String repositoryOwner;

    @Column(name = "repository_name", nullable = false, length = 100)
    private String repositoryName;

    @Column(name = "source_reference", nullable = false, length = 120)
    private String sourceReference;

    @Column(name = "evidence_description", columnDefinition = "TEXT")
    private String evidenceDescription;

    @Column(name = "evidence_status", nullable = false, length = 40)
    private String evidenceStatus;

    @Column(name = "source_url", nullable = false, length = 500)
    private String sourceUrl;

    @Column(name = "metadata_json", columnDefinition = "TEXT")
    private String metadataJson;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        if (this.collectedAt == null) {
            this.collectedAt = now;
        }
        this.updatedAt = now;
        syncLegacyFields();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
        syncLegacyFields();
    }

    private void syncLegacyFields() {
        if (this.evidenceStatus == null || this.evidenceStatus.isBlank()) {
            this.evidenceStatus = "COLLECTED";
        }
        this.verificationStatus = this.evidenceStatus;
        if (this.controlCode == null || this.controlCode.isBlank()) {
            this.controlCode = "GH-EVIDENCE";
        }
        if (this.sourcePlatform == null || this.sourcePlatform.isBlank()) {
            this.sourcePlatform = "GITHUB";
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public AiSystem getAiSystem() { return aiSystem; }
    public void setAiSystem(AiSystem aiSystem) { this.aiSystem = aiSystem; }

    public String getControlCode() { return controlCode; }
    public void setControlCode(String controlCode) { this.controlCode = controlCode; }

    public String getEvidenceTitle() { return evidenceTitle; }
    public void setEvidenceTitle(String evidenceTitle) { this.evidenceTitle = evidenceTitle; }

    public String getVerificationStatus() { return verificationStatus; }
    public void setVerificationStatus(String verificationStatus) { this.verificationStatus = verificationStatus; }

    public LocalDateTime getCollectedAt() { return collectedAt; }
    public void setCollectedAt(LocalDateTime collectedAt) { this.collectedAt = collectedAt; }

    public String getSourceKey() { return sourceKey; }
    public void setSourceKey(String sourceKey) { this.sourceKey = sourceKey; }

    public String getEvidenceType() { return evidenceType; }
    public void setEvidenceType(String evidenceType) { this.evidenceType = evidenceType; }

    public String getSourcePlatform() { return sourcePlatform; }
    public void setSourcePlatform(String sourcePlatform) { this.sourcePlatform = sourcePlatform; }

    public String getRepositoryOwner() { return repositoryOwner; }
    public void setRepositoryOwner(String repositoryOwner) { this.repositoryOwner = repositoryOwner; }

    public String getRepositoryName() { return repositoryName; }
    public void setRepositoryName(String repositoryName) { this.repositoryName = repositoryName; }

    public String getSourceReference() { return sourceReference; }
    public void setSourceReference(String sourceReference) { this.sourceReference = sourceReference; }

    public String getEvidenceDescription() { return evidenceDescription; }
    public void setEvidenceDescription(String evidenceDescription) { this.evidenceDescription = evidenceDescription; }

    public String getEvidenceStatus() { return evidenceStatus; }
    public void setEvidenceStatus(String evidenceStatus) { this.evidenceStatus = evidenceStatus; }

    public String getSourceUrl() { return sourceUrl; }
    public void setSourceUrl(String sourceUrl) { this.sourceUrl = sourceUrl; }

    public String getMetadataJson() { return metadataJson; }
    public void setMetadataJson(String metadataJson) { this.metadataJson = metadataJson; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
