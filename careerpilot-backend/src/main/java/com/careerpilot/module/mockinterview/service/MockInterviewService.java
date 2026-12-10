package com.careerpilot.module.mockinterview.service;

import com.careerpilot.module.mockinterview.dto.MockInterviewSessionDto;
import com.careerpilot.module.mockinterview.dto.StartInterviewRequest;
import com.careerpilot.module.mockinterview.dto.SubmitAnswerRequest;

import java.util.List;
import java.util.UUID;

public interface MockInterviewService {
    MockInterviewSessionDto startInterview(UUID userId, StartInterviewRequest request);
    MockInterviewSessionDto submitAnswer(UUID userId, UUID sessionId, SubmitAnswerRequest request);
    List<MockInterviewSessionDto> getUserSessions(UUID userId);
    MockInterviewSessionDto getSessionById(UUID userId, UUID sessionId);
}
