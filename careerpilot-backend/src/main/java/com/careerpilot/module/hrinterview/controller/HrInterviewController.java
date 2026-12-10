package com.careerpilot.module.hrinterview.controller;

import com.careerpilot.common.ApiResponse;
import com.careerpilot.module.hrinterview.dto.HrEvaluationDto;
import com.careerpilot.module.hrinterview.dto.HrInterviewDto;
import com.careerpilot.module.hrinterview.service.HrInterviewService;
import com.careerpilot.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/hr-interviews")
@RequiredArgsConstructor
public class HrInterviewController {

    private final HrInterviewService hrInterviewService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<HrInterviewDto>>> getMyInterviews(
            @AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(ApiResponse.success(
                hrInterviewService.getCandidateInterviews(currentUser.getId())));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<HrInterviewDto>> getInterview(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(
                hrInterviewService.getCandidateInterview(currentUser.getId(), id)));
    }

    @PostMapping("/{id}/accept")
    public ResponseEntity<ApiResponse<HrInterviewDto>> accept(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(
                hrInterviewService.acceptInvitation(currentUser.getId(), id)));
    }

    @PostMapping("/{id}/decline")
    public ResponseEntity<ApiResponse<HrInterviewDto>> decline(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(
                hrInterviewService.declineInvitation(currentUser.getId(), id)));
    }

    @GetMapping("/{id}/evaluations")
    public ResponseEntity<ApiResponse<List<HrEvaluationDto>>> getEvaluations(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(
                hrInterviewService.getCandidateEvaluations(currentUser.getId(), id)));
    }
}