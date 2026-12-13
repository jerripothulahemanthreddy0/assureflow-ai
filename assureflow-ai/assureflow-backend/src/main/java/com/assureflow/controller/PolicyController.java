package com.assureflow.controller;

import com.assureflow.dto.PolicyDocumentResponse;
import com.assureflow.dto.PolicyReviewRequest;
import com.assureflow.service.PolicyAnalysisService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/policies")
public class PolicyController {

    private final PolicyAnalysisService policyAnalysisService;

    public PolicyController(PolicyAnalysisService policyAnalysisService) {
        this.policyAnalysisService = policyAnalysisService;
    }

    @GetMapping
    public ResponseEntity<List<PolicyDocumentResponse>> getAllPolicies() {
        return ResponseEntity.ok(policyAnalysisService.getAllPolicies());
    }

    @GetMapping("/{id}")
    public ResponseEntity<PolicyDocumentResponse> getPolicyById(@PathVariable Long id) {
        return ResponseEntity.ok(policyAnalysisService.getPolicyById(id));
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<PolicyDocumentResponse> uploadPolicy(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "policyTitle", required = false) String policyTitle) {
        PolicyDocumentResponse uploaded = policyAnalysisService.uploadPolicy(file, policyTitle);
        return ResponseEntity.status(HttpStatus.CREATED).body(uploaded);
    }

    @PostMapping("/{id}/analyze")
    public ResponseEntity<PolicyDocumentResponse> analyzePolicy(@PathVariable Long id) {
        return ResponseEntity.ok(policyAnalysisService.analyzePolicy(id));
    }

    @PatchMapping("/{id}/review")
    public ResponseEntity<PolicyDocumentResponse> reviewPolicy(
            @PathVariable Long id,
            @Valid @RequestBody PolicyReviewRequest request) {
        return ResponseEntity.ok(policyAnalysisService.reviewPolicy(id, request));
    }
}
