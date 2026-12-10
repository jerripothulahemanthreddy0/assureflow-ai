package com.careerpilot.module.career.controller;

import com.careerpilot.common.ApiResponse;
import com.careerpilot.module.career.dto.CareerRecommendationDto;
import com.careerpilot.module.career.dto.InterviewQuestionDto;
import com.careerpilot.module.career.service.CareerService;
import com.careerpilot.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/career")
@RequiredArgsConstructor
public class CareerController {

    private final CareerService careerService;

    @GetMapping("/recommendations")
    public ResponseEntity<ApiResponse<List<CareerRecommendationDto>>> getCareerRecommendations(
            @AuthenticationPrincipal UserPrincipal currentUser) {
        List<CareerRecommendationDto> recommendations = careerService.getCareerRecommendations(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(recommendations));
    }

    @GetMapping("/interview-prep")
    public ResponseEntity<ApiResponse<List<InterviewQuestionDto>>> getInterviewPrep(
            @RequestParam(required = false) String category) {
        List<InterviewQuestionDto> questions = careerService.getInterviewPrepQuestions(category);
        return ResponseEntity.ok(ApiResponse.success(questions));
    }
}
