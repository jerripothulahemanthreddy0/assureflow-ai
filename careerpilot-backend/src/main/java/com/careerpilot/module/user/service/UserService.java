package com.careerpilot.module.user.service;

import com.careerpilot.module.user.dto.SkillDto;
import com.careerpilot.module.user.dto.UpdateProfileRequest;
import com.careerpilot.module.user.dto.UserProfileResponse;

import java.util.List;
import java.util.UUID;

public interface UserService {
    UserProfileResponse getProfile(UUID userId);
    UserProfileResponse updateProfile(UUID userId, UpdateProfileRequest request);
    List<SkillDto> getUserSkills(UUID userId);
    SkillDto addSkill(UUID userId, SkillDto skillDto);
    void deleteSkill(UUID userId, UUID skillId);
}
