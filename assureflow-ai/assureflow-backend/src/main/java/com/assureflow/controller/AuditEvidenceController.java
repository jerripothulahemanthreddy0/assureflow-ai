package com.assureflow.controller;

import com.assureflow.dto.*;
import com.assureflow.service.AuditEvidenceService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/audit-evidence")
public class AuditEvidenceController {

    private final AuditEvidenceService auditEvidenceService;

    public AuditEvidenceController(AuditEvidenceService auditEvidenceService) {
        this.auditEvidenceService = auditEvidenceService;
    }

    @PostMapping("/github/sync")
    public ResponseEntity<GitHubSyncResponse> syncGitHubEvidence(@Valid @RequestBody GitHubSyncRequest request) {
        return ResponseEntity.ok(auditEvidenceService.syncGitHubEvidence(request));
    }

    @GetMapping
    public ResponseEntity<List<AuditEvidenceResponse>> getAllEvidence(
            @RequestParam(required = false) String evidenceType,
            @RequestParam(required = false) String repository,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(auditEvidenceService.getAllEvidence(evidenceType, repository, status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AuditEvidenceResponse> getEvidenceById(@PathVariable Long id) {
        return ResponseEntity.ok(auditEvidenceService.getEvidenceById(id));
    }

    @GetMapping("/summary")
    public ResponseEntity<AuditEvidenceSummaryResponse> getSummary() {
        return ResponseEntity.ok(auditEvidenceService.getSummary());
    }

    @GetMapping("/github/health")
    public ResponseEntity<GitHubHealthResponse> checkGitHubHealth() {
        return ResponseEntity.ok(auditEvidenceService.checkGitHubHealth());
    }
}
