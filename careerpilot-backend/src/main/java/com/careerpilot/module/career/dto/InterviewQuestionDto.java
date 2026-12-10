package com.careerpilot.module.career.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewQuestionDto {
    private String id;
    private String category;
    private String question;
    private String difficulty;
    private List<String> keyPoints;
    private String answerFramework;
}
