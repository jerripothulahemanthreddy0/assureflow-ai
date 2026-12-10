package com.careerpilot.module.user.controller;

import com.careerpilot.common.ApiResponse;
import com.careerpilot.module.user.dto.SkillDto;
import com.careerpilot.module.user.dto.UpdateProfileRequest;
import com.careerpilot.module.user.dto.UserProfileResponse;
import com.careerpilot.module.user.service.UserService;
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
@RequestMapping("/api/v1/users/me")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping
    public ResponseEntity<ApiResponse<UserProfileResponse>> getMyProfile(
            @AuthenticationPrincipal UserPrincipal currentUser) {
        UserProfileResponse profile = userService.getProfile(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(profile));
    }

    @PutMapping
    public ResponseEntity<ApiResponse<UserProfileResponse>> updateMyProfile(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @Valid @RequestBody UpdateProfileRequest request) {
        UserProfileResponse profile = userService.updateProfile(currentUser.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", profile));
    }

    @GetMapping("/skills")
    public ResponseEntity<ApiResponse<List<SkillDto>>> getMySkills(
            @AuthenticationPrincipal UserPrincipal currentUser) {
        List<SkillDto> skills = userService.getUserSkills(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(skills));
    }

    @PostMapping("/skills")
    public ResponseEntity<ApiResponse<SkillDto>> addSkill(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @Valid @RequestBody SkillDto skillDto) {
        SkillDto added = userService.addSkill(currentUser.getId(), skillDto);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Skill added successfully", added));
    }

    @DeleteMapping("/skills/{skillId}")
    public ResponseEntity<ApiResponse<Void>> deleteSkill(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID skillId) {
        userService.deleteSkill(currentUser.getId(), skillId);
        return ResponseEntity.ok(ApiResponse.success("Skill deleted successfully", null));
    }
}
