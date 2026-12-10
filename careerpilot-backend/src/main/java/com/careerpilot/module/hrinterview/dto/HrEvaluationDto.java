package com.careerpilot.module.hrinterview.dto;

import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HrEvaluationDto {

    private UUID id;
    private UUID interviewId;
    private UUID recruiterUserId;
    private Integer overallScore;
    private Integer technicalScore;
    private Integer communicationScore;
    private Integer cultureScore;
    private String strengths;
    private String improvements;
    private String feedback;
    private LocalDateTime createdAt;
}