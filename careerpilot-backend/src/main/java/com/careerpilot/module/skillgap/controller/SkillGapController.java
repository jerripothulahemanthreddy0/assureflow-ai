package com.careerpilot.module.skillgap.controller;

import com.careerpilot.common.ApiResponse;
import com.careerpilot.module.skillgap.dto.AnalyzeJobRequest;
import com.careerpilot.module.skillgap.dto.SkillGapReportResponse;
import com.careerpilot.module.skillgap.service.SkillGapService;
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
@RequestMapping("/api/v1/skills/analyze")
@RequiredArgsConstructor
public class SkillGapController {

    private final SkillGapService skillGapService;

    @PostMapping
    public ResponseEntity<ApiResponse<SkillGapReportResponse>> analyzeJobDescription(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @Valid @RequestBody AnalyzeJobRequest request) {
        SkillGapReportResponse report = skillGapService.analyzeJobDescription(currentUser.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Skill gap analysis completed", report));
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<SkillGapReportResponse>>> getAnalysisHistory(
            @AuthenticationPrincipal UserPrincipal currentUser) {
        List<SkillGapReportResponse> history = skillGapService.getAnalysisHistory(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(history));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<SkillGapReportResponse>> getAnalysisById(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID id) {
        SkillGapReportResponse report = skillGapService.getAnalysisById(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.success(report));
    }
}
