package com.careerpilot.module.resume.controller;

import com.careerpilot.common.ApiResponse;
import com.careerpilot.module.resume.dto.CreateResumeRequest;
import com.careerpilot.module.resume.dto.ParsedResumeDto;
import com.careerpilot.module.resume.dto.ResumeDto;
import com.careerpilot.module.resume.service.ResumeParserService;
import com.careerpilot.module.resume.service.ResumeService;
import com.careerpilot.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/resumes")
@RequiredArgsConstructor
public class ResumeController {

    private final ResumeService resumeService;
    private final ResumeParserService resumeParserService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ResumeDto>>> getMyResumes(
            @AuthenticationPrincipal UserPrincipal currentUser) {
        List<ResumeDto> resumes = resumeService.getResumes(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(resumes));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ResumeDto>> getResumeById(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID id) {
        ResumeDto resume = resumeService.getResumeById(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.success(resume));
    }

    @PostMapping(value = "/upload-pdf", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<ParsedResumeDto>> uploadResumePdf(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @RequestParam("file") MultipartFile file) {
        ParsedResumeDto parsed = resumeParserService.parseResumePdf(file);
        return ResponseEntity.ok(ApiResponse.success("Resume parsed successfully", parsed));
    }

    @PostMapping("/match-job")
    public ResponseEntity<ApiResponse<com.careerpilot.module.resume.dto.ResumeMatchResultDto>> matchResumeToJob(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @Valid @RequestBody com.careerpilot.module.resume.dto.ResumeMatchRequest request) {
        com.careerpilot.module.resume.dto.ResumeMatchResultDto result = resumeService.matchResumeToJob(currentUser.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Resume matching analysis completed", result));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ResumeDto>> createResume(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @Valid @RequestBody CreateResumeRequest request) {
        ResumeDto created = resumeService.createResume(currentUser.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Resume created successfully", created));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ResumeDto>> updateResume(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID id,
            @Valid @RequestBody CreateResumeRequest request) {
        ResumeDto updated = resumeService.updateResume(currentUser.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success("Resume updated successfully", updated));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteResume(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID id) {
        resumeService.deleteResume(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Resume deleted successfully", null));
    }

    @PatchMapping("/{id}/default")
    public ResponseEntity<ApiResponse<ResumeDto>> setDefaultResume(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID id) {
        ResumeDto updated = resumeService.setDefaultResume(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Default resume updated", updated));
    }
}
