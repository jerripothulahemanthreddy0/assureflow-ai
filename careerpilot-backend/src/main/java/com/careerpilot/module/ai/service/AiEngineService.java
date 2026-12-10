package com.careerpilot.module.ai.service;

import com.careerpilot.module.mockinterview.dto.AnswerEvaluationDto;

import java.util.List;

public interface AiEngineService {
    boolean isExternalProviderConfigured();
    String generateFirstQuestion(String role, String difficulty, String interviewType);
    String generateFollowUpQuestion(String role, String difficulty, String interviewType, int questionIndex, String previousQuestion, String previousAnswer);
    AnswerEvaluationDto evaluateCandidateAnswer(String role, String difficulty, String interviewType, String question, String answer);
    String generateFinalReportSummary(String role, List<AnswerEvaluationDto> evaluations, int overallScore);
}
