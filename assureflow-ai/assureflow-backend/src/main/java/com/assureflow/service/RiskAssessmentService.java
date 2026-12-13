package com.assureflow.service;

import com.assureflow.dto.RiskAssessmentRequest;
import com.assureflow.dto.RiskAssessmentResponse;
import com.assureflow.dto.RiskAssessmentReviewRequest;

import java.util.List;

public interface RiskAssessmentService {

    List<RiskAssessmentResponse> getAllAssessments();

    RiskAssessmentResponse getAssessmentById(Long id);

    List<RiskAssessmentResponse> getAssessmentsByAiSystemId(Long aiSystemId);

    RiskAssessmentResponse createAssessment(RiskAssessmentRequest request);

    RiskAssessmentResponse updateAssessment(Long id, RiskAssessmentRequest request);

    RiskAssessmentResponse reviewAssessment(Long id, RiskAssessmentReviewRequest request);
}
