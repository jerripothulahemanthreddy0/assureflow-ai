package com.careerpilot.module.hrinterview.dto;

import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateHrInterviewRequest {

    @Future(message = "Scheduled time must be in the future")
    private LocalDateTime scheduledAt;

    @Size(max = 500)
    private String meetingLink;

    @Size(max = 2000)
    private String notes;

    private String status; // CANCELLED
}