package com.careerpilot.module.skillgap.dto;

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
public class AnalyzeJobRequest {

    @NotBlank(message = "Job description cannot be empty")
    private String jobDescription;

    private String jobTitle;
    private String companyName;
    private UUID applicationId;
}
