package com.careerpilot.module.user.dto;

import com.careerpilot.module.user.entity.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserProfileResponse {
    private UUID id;
    private String email;
    private String fullName;
    private String headline;
    private String phone;
    private String education;
    private String experience;
    private String careerInterests;
    private String preferredRoles;
    private String locationPreference;
    private int profileCompletionPercentage;
    private Role role;
    private List<SkillDto> skills;
    private LocalDateTime createdAt;
}
