package com.careerpilot.module.resume.dto;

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
public class ResumeMatchRequest {
    private UUID resumeId;
    private String customResumeText;

    @NotBlank(message = "Target job description is required for matching analysis")
    private String jobDescription;

    private String jobTitle;
    private String companyName;
}
