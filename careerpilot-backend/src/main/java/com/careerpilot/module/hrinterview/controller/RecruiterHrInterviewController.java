package com.careerpilot.module.hrinterview.controller;

import com.careerpilot.common.ApiResponse;
import com.careerpilot.module.hrinterview.dto.*;
import com.careerpilot.module.hrinterview.service.HrInterviewService;
import com.careerpilot.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/recruiter/hr-interviews")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('RECRUITER','ADMIN')")
public class RecruiterHrInterviewController {

    private final HrInterviewService hrInterviewService;

    @PostMapping
    public ResponseEntity<ApiResponse<HrInterviewDto>> schedule(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @Valid @RequestBody CreateHrInterviewRequest request) {
        HrInterviewDto created = hrInterviewService.scheduleInterview(currentUser.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Interview invitation scheduled", created));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<HrInterviewDto>>> list(
            @AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(ApiResponse.success(
                hrInterviewService.getRecruiterInterviews(currentUser.getId())));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<HrInterviewDto>> get(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(
                hrInterviewService.getRecruiterInterview(currentUser.getId(), id)));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<ApiResponse<HrInterviewDto>> update(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID id,
            @Valid @RequestBody UpdateHrInterviewRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                hrInterviewService.updateInterview(currentUser.getId(), id, request)));
    }

    @PostMapping("/{id}/complete")
    public ResponseEntity<ApiResponse<HrInterviewDto>> complete(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(
                hrInterviewService.completeInterview(currentUser.getId(), id)));
    }

    @PostMapping("/{id}/evaluation")
    public ResponseEntity<ApiResponse<HrEvaluationDto>> evaluate(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID id,
            @Valid @RequestBody HrEvaluationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(
                hrInterviewService.submitEvaluation(currentUser.getId(), id, request)));
    }

    @PostMapping("/{id}/release-feedback")
    public ResponseEntity<ApiResponse<HrInterviewDto>> releaseFeedback(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(
                hrInterviewService.releaseFeedback(currentUser.getId(), id)));
    }

    @GetMapping("/{id}/evaluations")
    public ResponseEntity<ApiResponse<List<HrEvaluationDto>>> evaluations(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(
                hrInterviewService.getRecruiterEvaluations(currentUser.getId(), id)));
    }
}