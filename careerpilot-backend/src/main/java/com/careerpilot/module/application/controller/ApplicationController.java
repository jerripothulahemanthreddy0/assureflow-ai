package com.careerpilot.module.application.controller;

import com.careerpilot.common.ApiResponse;
import com.careerpilot.module.application.dto.ApplicationHistoryResponse;
import com.careerpilot.module.application.dto.ApplicationResponse;
import com.careerpilot.module.application.dto.CreateApplicationRequest;
import com.careerpilot.module.application.dto.UpdateStatusRequest;
import com.careerpilot.module.application.entity.ApplicationStatus;
import com.careerpilot.module.application.service.ApplicationService;
import com.careerpilot.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/applications")
@RequiredArgsConstructor
public class ApplicationController {

    private final ApplicationService applicationService;

    @PostMapping
    public ResponseEntity<ApiResponse<ApplicationResponse>> createApplication(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @Valid @RequestBody CreateApplicationRequest request) {
        ApplicationResponse response = applicationService.createApplication(currentUser.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Application created successfully", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ApplicationResponse>>> getApplications(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @RequestParam(required = false) ApplicationStatus status,
            @RequestParam(required = false) String query) {
        List<ApplicationResponse> responses = applicationService.getApplications(currentUser.getId(), status, query);
        return ResponseEntity.ok(ApiResponse.success(responses));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ApplicationResponse>> getApplicationById(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID id) {
        ApplicationResponse response = applicationService.getApplicationById(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<ApplicationResponse>> updateStatus(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID id,
            @Valid @RequestBody UpdateStatusRequest request) {
        ApplicationResponse response = applicationService.updateStatus(currentUser.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success("Status updated successfully", response));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteApplication(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID id) {
        applicationService.deleteApplication(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Application deleted successfully", null));
    }

    @GetMapping("/{id}/history")
    public ResponseEntity<ApiResponse<List<ApplicationHistoryResponse>>> getApplicationHistory(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID id) {
        List<ApplicationHistoryResponse> history = applicationService.getApplicationHistory(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.success(history));
    }
}
