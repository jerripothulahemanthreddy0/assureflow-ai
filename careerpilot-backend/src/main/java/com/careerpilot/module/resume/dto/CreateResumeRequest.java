package com.careerpilot.module.resume.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateResumeRequest {

    @NotBlank(message = "Resume title is required")
    private String title;

    private String targetRole;
    private String versionName;
    private String summary;
    private String skillsList;
    private String experienceText;
    private String educationText;
    private Boolean isDefault;
}
