package com.careerpilot.module.user.controller;

import com.careerpilot.common.ApiResponse;
import com.careerpilot.module.user.dto.CreateRecruiterRequest;
import com.careerpilot.module.user.dto.UserDto;
import com.careerpilot.module.user.service.AdminRecruiterService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/recruiters")
@RequiredArgsConstructor
public class AdminRecruiterController {

    private final AdminRecruiterService adminRecruiterService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<UserDto>> createOrPromote(@Valid @RequestBody CreateRecruiterRequest request) {
        UserDto recruiter = adminRecruiterService.createOrPromote(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Recruiter account provisioned", recruiter));
    }
}