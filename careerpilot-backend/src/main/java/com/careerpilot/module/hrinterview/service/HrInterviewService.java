package com.careerpilot.module.hrinterview.service;

import com.careerpilot.module.hrinterview.dto.*;

import java.util.List;
import java.util.UUID;

public interface HrInterviewService {

    HrInterviewDto scheduleInterview(UUID recruiterUserId, CreateHrInterviewRequest request);

    List<HrInterviewDto> getCandidateInterviews(UUID candidateUserId);

    List<HrInterviewDto> getRecruiterInterviews(UUID recruiterUserId);

    HrInterviewDto getCandidateInterview(UUID candidateUserId, UUID interviewId);

    HrInterviewDto getRecruiterInterview(UUID recruiterUserId, UUID interviewId);

    HrInterviewDto acceptInvitation(UUID candidateUserId, UUID interviewId);

    HrInterviewDto declineInvitation(UUID candidateUserId, UUID interviewId);

    HrInterviewDto updateInterview(UUID recruiterUserId, UUID interviewId, UpdateHrInterviewRequest request);

    HrInterviewDto completeInterview(UUID recruiterUserId, UUID interviewId);

    HrEvaluationDto submitEvaluation(UUID recruiterUserId, UUID interviewId, HrEvaluationRequest request);

    HrInterviewDto releaseFeedback(UUID recruiterUserId, UUID interviewId);

    List<HrEvaluationDto> getCandidateEvaluations(UUID candidateUserId, UUID interviewId);

    List<HrEvaluationDto> getRecruiterEvaluations(UUID recruiterUserId, UUID interviewId);
}