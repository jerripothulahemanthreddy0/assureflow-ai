package com.assureflow.service;

import com.assureflow.dto.AuditEvidenceResponse;
import com.assureflow.dto.AuditEvidenceSummaryResponse;
import com.assureflow.dto.GitHubHealthResponse;
import com.assureflow.dto.GitHubSyncRequest;
import com.assureflow.dto.GitHubSyncResponse;

import java.util.List;

public interface AuditEvidenceService {

    GitHubSyncResponse syncGitHubEvidence(GitHubSyncRequest request);

    List<AuditEvidenceResponse> getAllEvidence(String evidenceType, String repository, String status);

    AuditEvidenceResponse getEvidenceById(Long id);

    AuditEvidenceSummaryResponse getSummary();

    GitHubHealthResponse checkGitHubHealth();
}
