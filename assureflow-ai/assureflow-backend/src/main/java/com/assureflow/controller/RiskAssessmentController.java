package com.assureflow.controller;

import com.assureflow.dto.RiskAssessmentRequest;
import com.assureflow.dto.RiskAssessmentResponse;
import com.assureflow.dto.RiskAssessmentReviewRequest;
import com.assureflow.service.RiskAssessmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST controller for AI Risk Assessment Engine.
 * Note: Authentication/RBAC is not yet implemented in Phase 3; the review endpoint records the
 * caller-supplied reviewer identity without enforcing role-based authorization.
 */
@RestController
@RequestMapping("/api/risk-assessments")
public class RiskAssessmentController {

    private final RiskAssessmentService riskAssessmentService;

    public RiskAssessmentController(RiskAssessmentService riskAssessmentService) {
        this.riskAssessmentService = riskAssessmentService;
    }

    @GetMapping
    public ResponseEntity<List<RiskAssessmentResponse>> getAllAssessments() {
        return ResponseEntity.ok(riskAssessmentService.getAllAssessments());
    }

    @GetMapping("/{id}")
    public ResponseEntity<RiskAssessmentResponse> getAssessmentById(@PathVariable Long id) {
        return ResponseEntity.ok(riskAssessmentService.getAssessmentById(id));
    }

    @GetMapping("/ai-system/{aiSystemId}")
    public ResponseEntity<List<RiskAssessmentResponse>> getAssessmentsByAiSystemId(@PathVariable Long aiSystemId) {
        return ResponseEntity.ok(riskAssessmentService.getAssessmentsByAiSystemId(aiSystemId));
    }

    @PostMapping
    public ResponseEntity<RiskAssessmentResponse> createAssessment(@Valid @RequestBody RiskAssessmentRequest request) {
        RiskAssessmentResponse created = riskAssessmentService.createAssessment(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<RiskAssessmentResponse> updateAssessment(
            @PathVariable Long id,
            @Valid @RequestBody RiskAssessmentRequest request) {
        return ResponseEntity.ok(riskAssessmentService.updateAssessment(id, request));
    }

    @PatchMapping("/{id}/review")
    public ResponseEntity<RiskAssessmentResponse> reviewAssessment(
            @PathVariable Long id,
            @Valid @RequestBody RiskAssessmentReviewRequest request) {
        return ResponseEntity.ok(riskAssessmentService.reviewAssessment(id, request));
    }
}
