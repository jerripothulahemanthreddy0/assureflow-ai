package com.careerpilot.module.hrinterview.dto;

import jakarta.validation.constraints.*;
import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HrEvaluationRequest {

    @NotNull(message = "Overall score is required")
    @Min(0)
    @Max(100)
    private Integer overallScore;

    @Min(0)
    @Max(10)
    private Integer technicalScore;

    @Min(0)
    @Max(10)
    private Integer communicationScore;

    @Min(0)
    @Max(10)
    private Integer cultureScore;

    @Size(max = 2000)
    private String strengths;

    @Size(max = 2000)
    private String improvements;

    @Size(max = 2000)
    private String feedback;
}