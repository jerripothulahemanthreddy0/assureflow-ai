package com.careerpilot.module.career.service;

import com.careerpilot.module.career.dto.CareerRecommendationDto;
import com.careerpilot.module.career.dto.InterviewQuestionDto;

import java.util.List;
import java.util.UUID;

public interface CareerService {
    List<CareerRecommendationDto> getCareerRecommendations(UUID userId);
    List<InterviewQuestionDto> getInterviewPrepQuestions(String category);
}
