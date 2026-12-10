package com.careerpilot.module.mockinterview.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StartInterviewRequest {

    @NotBlank(message = "Target role is required")
    private String targetRole;

    @NotBlank(message = "Interview type is required")
    private String interviewType; // TECHNICAL, BEHAVIORAL, SYSTEM_DESIGN

    @NotBlank(message = "Difficulty level is required")
    private String difficulty; // JUNIOR, MID, SENIOR

    @Builder.Default
    private int totalQuestions = 4;
}
