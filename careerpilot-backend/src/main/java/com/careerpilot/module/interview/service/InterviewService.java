package com.careerpilot.module.interview.service;

import com.careerpilot.module.interview.dto.InterviewResponse;
import com.careerpilot.module.interview.dto.ScheduleInterviewRequest;

import java.util.List;
import java.util.UUID;

public interface InterviewService {
    InterviewResponse scheduleInterview(UUID userId, ScheduleInterviewRequest request);
    List<InterviewResponse> getUpcomingInterviews(UUID userId);
    List<InterviewResponse> getAllInterviews(UUID userId);
    void deleteInterview(UUID userId, UUID interviewId);
}
