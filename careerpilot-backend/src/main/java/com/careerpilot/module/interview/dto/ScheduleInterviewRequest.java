package com.careerpilot.module.interview.dto;

import com.careerpilot.module.interview.entity.InterviewType;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ScheduleInterviewRequest {

    @NotNull(message = "Application ID is required")
    private UUID applicationId;

    @NotNull(message = "Scheduled time is required")
    private LocalDateTime scheduledTime;

    @Builder.Default
    private InterviewType interviewType = InterviewType.TECHNICAL;

    private String roundName;
    private String meetingLink;
    private String interviewerInfo;
    private String notes;
}
