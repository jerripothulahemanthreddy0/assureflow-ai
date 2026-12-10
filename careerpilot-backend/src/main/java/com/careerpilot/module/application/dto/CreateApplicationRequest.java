package com.careerpilot.module.application.dto;

import com.careerpilot.module.application.entity.ApplicationStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateApplicationRequest {

    @Valid
    @NotNull(message = "Job details are required")
    private JobDto job;

    @Builder.Default
    private ApplicationStatus status = ApplicationStatus.APPLIED;

    private String resumeVersion;
    private String notes;
}
