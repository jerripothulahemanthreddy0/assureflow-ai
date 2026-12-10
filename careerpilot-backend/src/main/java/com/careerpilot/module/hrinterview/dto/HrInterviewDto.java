package com.careerpilot.module.hrinterview.dto;

import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HrInterviewDto {

    private UUID id;
    private UUID candidateUserId;
    private UUID recruiterUserId;
    private String jobRole;
    private String interviewType;
    private String difficulty;
    private String status;
    private LocalDateTime scheduledAt;
    private Integer durationMinutes;
    private String meetingProvider;
    private String meetingLink;
    private String notes;
    private boolean feedbackReleased;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}