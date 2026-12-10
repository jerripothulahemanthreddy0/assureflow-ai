package com.careerpilot.module.mockinterview.controller;

import com.careerpilot.common.ApiResponse;
import com.careerpilot.module.mockinterview.dto.MockInterviewSessionDto;
import com.careerpilot.module.mockinterview.dto.StartInterviewRequest;
import com.careerpilot.module.mockinterview.dto.SubmitAnswerRequest;
import com.careerpilot.module.mockinterview.service.MockInterviewService;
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
@RequestMapping("/api/v1/mock-interviews")
@RequiredArgsConstructor
public class MockInterviewController {

    private final MockInterviewService mockInterviewService;

    @PostMapping
    public ResponseEntity<ApiResponse<MockInterviewSessionDto>> startInterview(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @Valid @RequestBody StartInterviewRequest request) {
        MockInterviewSessionDto session = mockInterviewService.startInterview(currentUser.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Mock interview session started", session));
    }

    @PostMapping("/{id}/answers")
    public ResponseEntity<ApiResponse<MockInterviewSessionDto>> submitAnswer(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID id,
            @Valid @RequestBody SubmitAnswerRequest request) {
        MockInterviewSessionDto session = mockInterviewService.submitAnswer(currentUser.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success("Answer evaluated", session));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<MockInterviewSessionDto>>> getMySessions(
            @AuthenticationPrincipal UserPrincipal currentUser) {
        List<MockInterviewSessionDto> sessions = mockInterviewService.getUserSessions(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(sessions));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MockInterviewSessionDto>> getSessionById(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID id) {
        MockInterviewSessionDto session = mockInterviewService.getSessionById(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.success(session));
    }
}
