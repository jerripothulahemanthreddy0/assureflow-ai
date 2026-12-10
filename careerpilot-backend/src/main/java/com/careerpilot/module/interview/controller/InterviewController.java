package com.careerpilot.module.interview.controller;

import com.careerpilot.common.ApiResponse;
import com.careerpilot.module.interview.dto.InterviewResponse;
import com.careerpilot.module.interview.dto.ScheduleInterviewRequest;
import com.careerpilot.module.interview.service.InterviewService;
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
@RequestMapping("/api/v1/interviews")
@RequiredArgsConstructor
public class InterviewController {

    private final InterviewService interviewService;

    @PostMapping
    public ResponseEntity<ApiResponse<InterviewResponse>> scheduleInterview(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @Valid @RequestBody ScheduleInterviewRequest request) {
        InterviewResponse response = interviewService.scheduleInterview(currentUser.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Interview scheduled successfully", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<InterviewResponse>>> getAllInterviews(
            @AuthenticationPrincipal UserPrincipal currentUser) {
        List<InterviewResponse> responses = interviewService.getAllInterviews(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(responses));
    }

    @GetMapping("/upcoming")
    public ResponseEntity<ApiResponse<List<InterviewResponse>>> getUpcomingInterviews(
            @AuthenticationPrincipal UserPrincipal currentUser) {
        List<InterviewResponse> responses = interviewService.getUpcomingInterviews(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(responses));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteInterview(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID id) {
        interviewService.deleteInterview(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Interview deleted successfully", null));
    }
}
