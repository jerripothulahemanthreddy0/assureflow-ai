package com.careerpilot.module.hrinterview.dto;

import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateHrInterviewRequest {

    private UUID candidateUserId;

    @Email(message = "Candidate email must be valid")
    private String candidateEmail;

    @NotBlank(message = "Job role is required")
    @Size(max = 100)
    private String jobRole;

    @NotBlank(message = "Interview type is required")
    private String interviewType; // TECHNICAL, HR, BEHAVIORAL, MIXED

    @NotBlank(message = "Difficulty is required")
    private String difficulty; // BEGINNER, INTERMEDIATE, ADVANCED

    @Future(message = "Scheduled time must be in the future")
    private LocalDateTime scheduledAt;

    @Min(5)
    @Max(240)
    private Integer durationMinutes;

    private String meetingProvider; // GOOGLE_MEET, ZOOM, IN_APP

    @Size(max = 500)
    private String meetingLink;

    @Size(max = 2000)
    private String notes;
}