package com.careerpilot.module.mockinterview.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MockInterviewSessionDto {
    private UUID id;
    private UUID userId;
    private String targetRole;
    private String interviewType;
    private String difficulty;
    private String status;
    private int currentQuestionIndex;
    private int totalQuestions;
    private Integer overallScore;
    private String feedbackSummary;
    private String strengthsText;
    private String weaknessesText;
    private List<MockInterviewMessageDto> messages;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
