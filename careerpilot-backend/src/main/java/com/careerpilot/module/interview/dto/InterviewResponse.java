package com.careerpilot.module.interview.dto;

import com.careerpilot.module.interview.entity.InterviewType;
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
public class InterviewResponse {
    private UUID id;
    private UUID applicationId;
    private String companyName;
    private String jobTitle;
    private LocalDateTime scheduledTime;
    private InterviewType interviewType;
    private String roundName;
    private String meetingLink;
    private String interviewerInfo;
    private String notes;
    private String outcome;
}
