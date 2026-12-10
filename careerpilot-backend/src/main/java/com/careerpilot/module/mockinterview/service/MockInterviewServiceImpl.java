package com.careerpilot.module.mockinterview.service;

import com.careerpilot.common.exception.ResourceNotFoundException;
import com.careerpilot.module.ai.service.AiEngineService;
import com.careerpilot.module.mockinterview.dto.*;
import com.careerpilot.module.mockinterview.entity.MockInterviewMessage;
import com.careerpilot.module.mockinterview.entity.MockInterviewSession;
import com.careerpilot.module.mockinterview.repository.MockInterviewSessionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class MockInterviewServiceImpl implements MockInterviewService {

    private final MockInterviewSessionRepository sessionRepository;
    private final AiEngineService aiEngineService;

    @Override
    @Transactional
    public MockInterviewSessionDto startInterview(UUID userId, StartInterviewRequest request) {
        int totalQuestions = Math.max(2, Math.min(request.getTotalQuestions(), 6));

        MockInterviewSession session = MockInterviewSession.builder()
                .userId(userId)
                .targetRole(request.getTargetRole().trim())
                .interviewType(request.getInterviewType().toUpperCase().trim())
                .difficulty(request.getDifficulty().toUpperCase().trim())
                .status("IN_PROGRESS")
                .currentQuestionIndex(1)
                .totalQuestions(totalQuestions)
                .build();

        // Generate First Question
        String firstQuestion = aiEngineService.generateFirstQuestion(
                session.getTargetRole(),
                session.getDifficulty(),
                session.getInterviewType()
        );

        MockInterviewMessage message = MockInterviewMessage.builder()
                .senderRole("INTERVIEWER")
                .questionNumber(1)
                .content(firstQuestion)
                .build();

        session.addMessage(message);

        MockInterviewSession saved = sessionRepository.save(session);
        return mapToDto(saved);
    }

    @Override
    @Transactional
    public MockInterviewSessionDto submitAnswer(UUID userId, UUID sessionId, SubmitAnswerRequest request) {
        MockInterviewSession session = sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview session not found or unauthorized"));

        if (!"IN_PROGRESS".equalsIgnoreCase(session.getStatus())) {
            throw new IllegalStateException("This interview session has already ended or is not active.");
        }

        // Find the latest interviewer question
        String latestQuestion = "Describe your approach.";
        int qNum = session.getCurrentQuestionIndex();
        for (int i = session.getMessages().size() - 1; i >= 0; i--) {
            MockInterviewMessage m = session.getMessages().get(i);
            if ("INTERVIEWER".equalsIgnoreCase(m.getSenderRole())) {
                latestQuestion = m.getContent();
                break;
            }
        }

        // Evaluate candidate's answer
        AnswerEvaluationDto evaluation = aiEngineService.evaluateCandidateAnswer(
                session.getTargetRole(),
                session.getDifficulty(),
                session.getInterviewType(),
                latestQuestion,
                request.getAnswer().trim()
        );

        // Record Candidate answer
        MockInterviewMessage candidateMsg = MockInterviewMessage.builder()
                .senderRole("CANDIDATE")
                .questionNumber(qNum)
                .content(request.getAnswer().trim())
                .evaluationFeedback(evaluation.getFeedback())
                .evaluationScore(evaluation.getScore())
                .build();
        session.addMessage(candidateMsg);

        // Check if finished
        if (session.getCurrentQuestionIndex() >= session.getTotalQuestions()) {
            session.setStatus("COMPLETED");

            // Calculate overall score (average of answers * 10)
            List<Integer> scores = session.getMessages().stream()
                    .filter(m -> "CANDIDATE".equalsIgnoreCase(m.getSenderRole()) && m.getEvaluationScore() != null)
                    .map(MockInterviewMessage::getEvaluationScore)
                    .collect(Collectors.toList());

            int avg = scores.isEmpty() ? 70 : (int) Math.round(scores.stream().mapToInt(Integer::intValue).average().orElse(7.0) * 10.0);
            session.setOverallScore(avg);

            session.setFeedbackSummary(aiEngineService.generateFinalReportSummary(session.getTargetRole(), List.of(evaluation), avg));
            session.setStrengthsText("Clear articulation of core concepts; acknowledged technical constraints.");
            session.setWeaknessesText("Deepen edge-case explanations, quantitative metrics, and architectural trade-offs.");
        } else {
            // Next Question
            int nextIndex = session.getCurrentQuestionIndex() + 1;
            session.setCurrentQuestionIndex(nextIndex);

            String nextQuestion = aiEngineService.generateFollowUpQuestion(
                    session.getTargetRole(),
                    session.getDifficulty(),
                    session.getInterviewType(),
                    nextIndex,
                    latestQuestion,
                    request.getAnswer()
            );

            MockInterviewMessage nextMsg = MockInterviewMessage.builder()
                    .senderRole("INTERVIEWER")
                    .questionNumber(nextIndex)
                    .content(nextQuestion)
                    .build();
            session.addMessage(nextMsg);
        }

        MockInterviewSession updated = sessionRepository.save(session);
        return mapToDto(updated);
    }

    @Override
    @Transactional(readOnly = true)
    public List<MockInterviewSessionDto> getUserSessions(UUID userId) {
        return sessionRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public MockInterviewSessionDto getSessionById(UUID userId, UUID sessionId) {
        MockInterviewSession session = sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview session not found with id: " + sessionId));
        return mapToDto(session);
    }

    private MockInterviewSessionDto mapToDto(MockInterviewSession s) {
        List<MockInterviewMessageDto> msgs = s.getMessages() != null
                ? s.getMessages().stream().map(this::mapMessageToDto).collect(Collectors.toList())
                : Collections.emptyList();

        return MockInterviewSessionDto.builder()
                .id(s.getId())
                .userId(s.getUserId())
                .targetRole(s.getTargetRole())
                .interviewType(s.getInterviewType())
                .difficulty(s.getDifficulty())
                .status(s.getStatus())
                .currentQuestionIndex(s.getCurrentQuestionIndex())
                .totalQuestions(s.getTotalQuestions())
                .overallScore(s.getOverallScore())
                .feedbackSummary(s.getFeedbackSummary())
                .strengthsText(s.getStrengthsText())
                .weaknessesText(s.getWeaknessesText())
                .messages(msgs)
                .createdAt(s.getCreatedAt())
                .updatedAt(s.getUpdatedAt())
                .build();
    }

    private MockInterviewMessageDto mapMessageToDto(MockInterviewMessage m) {
        return MockInterviewMessageDto.builder()
                .id(m.getId())
                .senderRole(m.getSenderRole())
                .questionNumber(m.getQuestionNumber())
                .content(m.getContent())
                .evaluationFeedback(m.getEvaluationFeedback())
                .evaluationScore(m.getEvaluationScore())
                .createdAt(m.getCreatedAt())
                .build();
    }
}
