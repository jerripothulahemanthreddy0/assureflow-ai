package com.careerpilot.module.application.controller;

import com.careerpilot.common.ApiResponse;
import com.careerpilot.module.application.dto.JobDto;
import com.careerpilot.module.application.service.JobService;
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
@RequestMapping("/api/v1/jobs")
@RequiredArgsConstructor
public class JobController {

    private final JobService jobService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<JobDto>>> searchJobs(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String employmentType) {
        List<JobDto> jobs = jobService.searchJobs(query, location, employmentType);
        return ResponseEntity.ok(ApiResponse.success(jobs));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<JobDto>> getJobById(@PathVariable UUID id) {
        JobDto job = jobService.getJobById(id);
        return ResponseEntity.ok(ApiResponse.success(job));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<JobDto>> createJob(@Valid @RequestBody JobDto request) {
        JobDto created = jobService.createJob(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Job listing created successfully", created));
    }

    @GetMapping("/saved")
    public ResponseEntity<ApiResponse<List<JobDto>>> getSavedJobs(
            @AuthenticationPrincipal UserPrincipal currentUser) {
        List<JobDto> savedJobs = jobService.getSavedJobs(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(savedJobs));
    }

    @PostMapping("/{id}/save")
    public ResponseEntity<ApiResponse<JobDto>> saveJob(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID id) {
        JobDto job = jobService.saveJob(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Job saved to bookmarks", job));
    }

    @DeleteMapping("/{id}/save")
    public ResponseEntity<ApiResponse<Void>> unsaveJob(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID id) {
        jobService.unsaveJob(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Job removed from bookmarks", null));
    }
}
