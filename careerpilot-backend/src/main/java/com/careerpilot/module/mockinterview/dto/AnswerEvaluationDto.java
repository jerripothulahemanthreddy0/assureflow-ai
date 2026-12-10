package com.careerpilot.module.mockinterview.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnswerEvaluationDto {
    private int score; // 1-10
    private String feedback;
    private List<String> technicalStrengths;
    private List<String> areasForImprovement;
    private String suggestedKeyPoints;
}
