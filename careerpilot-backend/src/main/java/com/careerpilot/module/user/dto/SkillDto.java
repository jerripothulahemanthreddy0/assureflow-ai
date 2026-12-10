package com.careerpilot.module.user.dto;

import com.careerpilot.module.user.entity.ProficiencyLevel;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SkillDto {
    private UUID id;

    @NotBlank(message = "Skill name cannot be blank")
    private String skillName;

    @Builder.Default
    private ProficiencyLevel proficiencyLevel = ProficiencyLevel.INTERMEDIATE;

    private Integer yearsOfExperience;
}
