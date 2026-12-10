package com.careerpilot.module.mockinterview.dto;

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
public class MockInterviewMessageDto {
    private UUID id;
    private String senderRole;
    private int questionNumber;
    private String content;
    private String evaluationFeedback;
    private Integer evaluationScore;
    private LocalDateTime createdAt;
}
