package com.assureflow.service;

import com.assureflow.dto.*;
import com.assureflow.entity.AiSystem;
import com.assureflow.entity.AuditEvidence;
import com.assureflow.exception.ResourceNotFoundException;
import com.assureflow.repository.AiSystemRepository;
import com.assureflow.repository.AuditEvidenceRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class AuditEvidenceServiceImpl implements AuditEvidenceService {

    private final AuditEvidenceRepository auditEvidenceRepository;
    private final AiSystemRepository aiSystemRepository;
    private final GitHubClientService gitHubClientService;
    private final ObjectMapper objectMapper;

    public AuditEvidenceServiceImpl(
            AuditEvidenceRepository auditEvidenceRepository,
            AiSystemRepository aiSystemRepository,
            GitHubClientService gitHubClientService,
            ObjectMapper objectMapper) {
        this.auditEvidenceRepository = auditEvidenceRepository;
        this.aiSystemRepository = aiSystemRepository;
        this.gitHubClientService = gitHubClientService;
        this.objectMapper = objectMapper;
    }

    @Override
    @Transactional
    public GitHubSyncResponse syncGitHubEvidence(GitHubSyncRequest request) {
        String owner = request.getOwner().trim();
        String repo = request.getRepo().trim();

        AiSystem relatedSystem = null;
        if (request.getAiSystemId() != null) {
            relatedSystem = aiSystemRepository.findById(request.getAiSystemId())
                    .orElseThrow(() -> new ResourceNotFoundException("AI System not found with id: " + request.getAiSystemId()));
        }

        List<JsonNode> pullRequests = gitHubClientService.fetchPullRequests(owner, repo);
        List<JsonNode> workflowRuns = gitHubClientService.fetchWorkflowRuns(owner, repo);

        int prsSynced = 0;
        int reviewsSynced = 0;
        int runsSynced = 0;
        int createdCount = 0;
        int updatedCount = 0;

        for (JsonNode pr : pullRequests) {
            int prNumber = pr.path("number").asInt();
            String prTitle = pr.path("title").asText("Untitled PR");
            String author = pr.path("user").path("login").asText("unknown");
            String state = pr.path("state").asText("open");
            String createdAt = pr.path("created_at").asText(null);
            String updatedAt = pr.path("updated_at").asText(null);
            String mergedAt = pr.path("merged_at").isNull() ? null : pr.path("merged_at").asText(null);
            boolean merged = mergedAt != null && !mergedAt.isBlank();
            String htmlUrl = pr.path("html_url").asText("https://github.com/" + owner + "/" + repo + "/pull/" + prNumber);

            String evidenceStatus = merged ? "MERGED" : state.toUpperCase();
            String sourceKey = String.format("github:%s/%s:pr:%d", owner.toLowerCase(), repo.toLowerCase(), prNumber);

            Map<String, Object> metadata = new LinkedHashMap<>();
            metadata.put("prNumber", prNumber);
            metadata.put("title", prTitle);
            metadata.put("author", author);
            metadata.put("state", state);
            metadata.put("merged", merged);
            metadata.put("createdAt", createdAt);
            metadata.put("updatedAt", updatedAt);
            metadata.put("mergedAt", mergedAt);

            boolean isNew = upsertEvidence(
                    sourceKey,
                    relatedSystem,
                    "GH-PR",
                    truncate("PR #" + prNumber + ": " + prTitle, 200),
                    "PULL_REQUEST",
                    owner,
                    repo,
                    "PR #" + prNumber,
                    String.format("Pull request by @%s (%s). State: %s, Merged: %s.", author, owner + "/" + repo, state, merged),
                    evidenceStatus,
                    htmlUrl,
                    metadata
            );
            prsSynced++;
            if (isNew) createdCount++; else updatedCount++;

            List<JsonNode> reviews = gitHubClientService.fetchPullRequestReviews(owner, repo, prNumber);
            for (JsonNode review : reviews) {
                long reviewId = review.path("id").asLong(0L);
                String reviewer = review.path("user").path("login").asText("unknown");
                String reviewState = review.path("state").asText("COMMENTED").toUpperCase();
                String submittedAt = review.path("submitted_at").asText(null);
                String reviewUrl = review.path("html_url").asText(htmlUrl);

                String reviewKey = reviewId > 0
                        ? String.format("github:%s/%s:pr:%d:review:%d", owner.toLowerCase(), repo.toLowerCase(), prNumber, reviewId)
                        : String.format("github:%s/%s:pr:%d:review:%s:%s", owner.toLowerCase(), repo.toLowerCase(), prNumber, reviewer, submittedAt);

                Map<String, Object> reviewMeta = new LinkedHashMap<>();
                reviewMeta.put("prNumber", prNumber);
                reviewMeta.put("prTitle", prTitle);
                reviewMeta.put("reviewId", reviewId);
                reviewMeta.put("reviewer", reviewer);
                reviewMeta.put("reviewState", reviewState);
                reviewMeta.put("submittedAt", submittedAt);
                reviewMeta.put("approved", "APPROVED".equalsIgnoreCase(reviewState));

                boolean isReviewNew = upsertEvidence(
                        reviewKey,
                        relatedSystem,
                        "GH-REVIEW",
                        truncate("Review on PR #" + prNumber + " by @" + reviewer + " (" + reviewState + ")", 200),
                        "CODE_REVIEW",
                        owner,
                        repo,
                        "PR #" + prNumber + " Review #" + reviewId,
                        String.format("Code review on PR #%d (%s) by @%s. Review state: %s.", prNumber, prTitle, reviewer, reviewState),
                        reviewState,
                        reviewUrl,
                        reviewMeta
                );
                reviewsSynced++;
                if (isReviewNew) createdCount++; else updatedCount++;
            }
        }

        for (JsonNode run : workflowRuns) {
            long runId = run.path("id").asLong();
            String workflowName = run.path("name").asText("GitHub Actions Workflow");
            String branch = run.path("head_branch").asText("unknown");
            String commitSha = run.path("head_sha").asText("");
            String event = run.path("event").asText("unknown");
            String status = run.path("status").asText("unknown").toUpperCase();
            String conclusion = run.path("conclusion").isNull() ? null : run.path("conclusion").asText(null);
            String createdAt = run.path("created_at").asText(null);
            String updatedAt = run.path("updated_at").asText(null);
            String htmlUrl = run.path("html_url").asText("https://github.com/" + owner + "/" + repo + "/actions/runs/" + runId);

            String evidenceStatus = StringUtils.hasText(conclusion) ? conclusion.toUpperCase() : status;
            String runKey = String.format("github:%s/%s:run:%d", owner.toLowerCase(), repo.toLowerCase(), runId);

            Map<String, Object> runMeta = new LinkedHashMap<>();
            runMeta.put("runId", runId);
            runMeta.put("workflowName", workflowName);
            runMeta.put("branch", branch);
            runMeta.put("commitSha", commitSha);
            runMeta.put("event", event);
            runMeta.put("status", status);
            runMeta.put("conclusion", conclusion);
            runMeta.put("createdAt", createdAt);
            runMeta.put("updatedAt", updatedAt);

            boolean isRunNew = upsertEvidence(
                    runKey,
                    relatedSystem,
                    "GH-ACTION",
                    truncate("Workflow: " + workflowName + " (" + branch + ")", 200),
                    "WORKFLOW_RUN",
                    owner,
                    repo,
                    "Run #" + runId,
                    String.format("GitHub Actions workflow '%s' triggered by event '%s' on branch '%s'. Status: %s, Conclusion: %s.",
                            workflowName, event, branch, status, conclusion != null ? conclusion : "pending"),
                    evidenceStatus,
                    htmlUrl,
                    runMeta
            );
            runsSynced++;
            if (isRunNew) createdCount++; else updatedCount++;
        }

        GitHubSyncResponse response = new GitHubSyncResponse();
        response.setOwner(owner);
        response.setRepo(repo);
        response.setPullRequestsSynced(prsSynced);
        response.setReviewsSynced(reviewsSynced);
        response.setWorkflowRunsSynced(runsSynced);
        response.setCreatedCount(createdCount);
        response.setUpdatedCount(updatedCount);
        response.setSyncedAt(LocalDateTime.now());
        response.setNote("Collected GitHub artifacts are raw audit evidence and require human GRC review; they do not automatically prove compliance.");
        return response;
    }

    @Override
    @Transactional(readOnly = true)
    public List<AuditEvidenceResponse> getAllEvidence(String evidenceType, String repository, String status) {
        String cleanType = StringUtils.hasText(evidenceType) && !"ALL".equalsIgnoreCase(evidenceType.trim())
                ? evidenceType.trim() : null;
        String cleanRepo = StringUtils.hasText(repository) ? repository.trim() : null;
        String cleanStatus = StringUtils.hasText(status) && !"ALL".equalsIgnoreCase(status.trim())
                ? status.trim() : null;

        List<AuditEvidence> records = (cleanType == null && cleanRepo == null && cleanStatus == null)
                ? auditEvidenceRepository.findAllByOrderByCollectedAtDesc()
                : auditEvidenceRepository.searchEvidence(cleanType, cleanRepo, cleanStatus);

        return records.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public AuditEvidenceResponse getEvidenceById(Long id) {
        AuditEvidence evidence = auditEvidenceRepository.findWithAiSystemById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Audit evidence not found with id: " + id));
        return mapToResponse(evidence);
    }

    @Override
    @Transactional(readOnly = true)
    public AuditEvidenceSummaryResponse getSummary() {
        AuditEvidenceSummaryResponse summary = new AuditEvidenceSummaryResponse();
        summary.setTotalEvidence(auditEvidenceRepository.count());

        Map<String, Long> byType = new LinkedHashMap<>();
        byType.put("PULL_REQUEST", 0L);
        byType.put("CODE_REVIEW", 0L);
        byType.put("WORKFLOW_RUN", 0L);
        for (Object[] row : auditEvidenceRepository.countGroupedByType()) {
            if (row[0] != null) {
                byType.put(row[0].toString(), ((Number) row[1]).longValue());
            }
        }

        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (Object[] row : auditEvidenceRepository.countGroupedByStatus()) {
            if (row[0] != null) {
                byStatus.put(row[0].toString(), ((Number) row[1]).longValue());
            }
        }

        summary.setByType(byType);
        summary.setByStatus(byStatus);
        return summary;
    }

    @Override
    public GitHubHealthResponse checkGitHubHealth() {
        return gitHubClientService.checkHealth();
    }

    private boolean upsertEvidence(
            String sourceKey,
            AiSystem relatedSystem,
            String controlCode,
            String title,
            String evidenceType,
            String owner,
            String repo,
            String sourceReference,
            String description,
            String evidenceStatus,
            String sourceUrl,
            Map<String, Object> metadata) {
        Optional<AuditEvidence> existing = auditEvidenceRepository.findBySourceKey(sourceKey);
        boolean isNew = existing.isEmpty();
        AuditEvidence entity = existing.orElseGet(AuditEvidence::new);

        entity.setSourceKey(sourceKey);
        if (relatedSystem != null) {
            entity.setAiSystem(relatedSystem);
        }
        entity.setControlCode(controlCode);
        entity.setEvidenceTitle(title);
        entity.setEvidenceType(evidenceType);
        entity.setSourcePlatform("GITHUB");
        entity.setRepositoryOwner(owner);
        entity.setRepositoryName(repo);
        entity.setSourceReference(truncate(sourceReference, 120));
        entity.setEvidenceDescription(description);
        entity.setEvidenceStatus(evidenceStatus);
        entity.setVerificationStatus(evidenceStatus);
        entity.setSourceUrl(truncate(sourceUrl, 500));
        entity.setMetadataJson(serializeMetadata(metadata));

        auditEvidenceRepository.save(entity);
        return isNew;
    }

    private AuditEvidenceResponse mapToResponse(AuditEvidence e) {
        AuditEvidenceResponse dto = new AuditEvidenceResponse();
        dto.setId(e.getId());
        if (e.getAiSystem() != null) {
            dto.setAiSystemId(e.getAiSystem().getId());
            String sysName = StringUtils.hasText(e.getAiSystem().getSystemName())
                    ? e.getAiSystem().getSystemName()
                    : e.getAiSystem().getName();
            dto.setAiSystemName(sysName);
        }
        dto.setControlCode(e.getControlCode());
        dto.setEvidenceTitle(e.getEvidenceTitle());
        dto.setEvidenceType(e.getEvidenceType());
        dto.setSourcePlatform(e.getSourcePlatform());
        dto.setRepositoryOwner(e.getRepositoryOwner());
        dto.setRepositoryName(e.getRepositoryName());
        dto.setSourceReference(e.getSourceReference());
        dto.setEvidenceDescription(e.getEvidenceDescription());
        dto.setEvidenceStatus(e.getEvidenceStatus());
        dto.setSourceUrl(e.getSourceUrl());
        dto.setMetadata(deserializeMetadata(e.getMetadataJson()));
        dto.setCollectedAt(e.getCollectedAt());
        dto.setUpdatedAt(e.getUpdatedAt());
        return dto;
    }

    private String serializeMetadata(Map<String, Object> metadata) {
        try {
            return objectMapper.writeValueAsString(metadata);
        } catch (Exception ex) {
            return "{}";
        }
    }

    private Map<String, Object> deserializeMetadata(String json) {
        if (!StringUtils.hasText(json)) {
            return Map.of();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception ex) {
            return Map.of();
        }
    }

    private String truncate(String value, int maxLen) {
        if (value == null) return "";
        return value.length() <= maxLen ? value : value.substring(0, maxLen);
    }
}
