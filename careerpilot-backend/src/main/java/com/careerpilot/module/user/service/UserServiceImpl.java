package com.careerpilot.module.user.service;

import com.careerpilot.common.exception.DuplicateResourceException;
import com.careerpilot.common.exception.ResourceNotFoundException;
import com.careerpilot.module.user.dto.SkillDto;
import com.careerpilot.module.user.dto.UpdateProfileRequest;
import com.careerpilot.module.user.dto.UserProfileResponse;
import com.careerpilot.module.user.entity.User;
import com.careerpilot.module.user.entity.UserSkill;
import com.careerpilot.module.user.repository.UserRepository;
import com.careerpilot.module.user.repository.UserSkillRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final UserSkillRepository userSkillRepository;

    @Override
    @Transactional(readOnly = true)
    public UserProfileResponse getProfile(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        List<SkillDto> skills = user.getSkills().stream()
                .map(this::mapToSkillDto)
                .collect(Collectors.toList());

        return UserProfileResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .headline(user.getHeadline())
                .phone(user.getPhone())
                .education(user.getEducation())
                .experience(user.getExperience())
                .careerInterests(user.getCareerInterests())
                .preferredRoles(user.getPreferredRoles())
                .locationPreference(user.getLocationPreference())
                .profileCompletionPercentage(computeProfileCompletion(user, skills.size()))
                .role(user.getRole())
                .skills(skills)
                .createdAt(user.getCreatedAt())
                .build();
    }

    private int computeProfileCompletion(User user, int skillCount) {
        int score = 15; // account baseline
        if (user.getFullName() != null && !user.getFullName().isBlank()) score += 10;
        if (user.getHeadline() != null && !user.getHeadline().isBlank()) score += 10;
        if (user.getPhone() != null && !user.getPhone().isBlank()) score += 10;
        if (user.getEducation() != null && !user.getEducation().isBlank()) score += 15;
        if (user.getExperience() != null && !user.getExperience().isBlank()) score += 15;
        if (user.getPreferredRoles() != null && !user.getPreferredRoles().isBlank()) score += 10;
        if (skillCount >= 5) score += 15;
        else if (skillCount >= 1) score += 8;
        return Math.min(score, 100);
    }

    @Override
    @Transactional
    public UserProfileResponse updateProfile(UUID userId, UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        user.setFullName(request.getFullName().trim());
        user.setHeadline(request.getHeadline());
        user.setPhone(request.getPhone());
        user.setEducation(request.getEducation());
        user.setExperience(request.getExperience());
        user.setCareerInterests(request.getCareerInterests());
        user.setPreferredRoles(request.getPreferredRoles());
        user.setLocationPreference(request.getLocationPreference());

        User updated = userRepository.save(user);
        return getProfile(updated.getId());
    }

    @Override
    @Transactional(readOnly = true)
    public List<SkillDto> getUserSkills(UUID userId) {
        return userSkillRepository.findByUserId(userId).stream()
                .map(this::mapToSkillDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public SkillDto addSkill(UUID userId, SkillDto skillDto) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        String normalizedName = skillDto.getSkillName().trim().toLowerCase();
        if (userSkillRepository.existsByUserIdAndSkillNameIgnoreCase(userId, normalizedName)) {
            throw new DuplicateResourceException("Skill '" + skillDto.getSkillName() + "' is already in your profile.");
        }

        UserSkill userSkill = UserSkill.builder()
                .user(user)
                .skillName(skillDto.getSkillName().trim())
                .proficiencyLevel(skillDto.getProficiencyLevel())
                .yearsOfExperience(skillDto.getYearsOfExperience())
                .build();

        UserSkill saved = userSkillRepository.save(userSkill);
        return mapToSkillDto(saved);
    }

    @Override
    @Transactional
    public void deleteSkill(UUID userId, UUID skillId) {
        UserSkill skill = userSkillRepository.findByIdAndUserId(skillId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Skill not found or access denied."));

        userSkillRepository.delete(skill);
    }

    private SkillDto mapToSkillDto(UserSkill skill) {
        return SkillDto.builder()
                .id(skill.getId())
                .skillName(skill.getSkillName())
                .proficiencyLevel(skill.getProficiencyLevel())
                .yearsOfExperience(skill.getYearsOfExperience())
                .build();
    }
}
