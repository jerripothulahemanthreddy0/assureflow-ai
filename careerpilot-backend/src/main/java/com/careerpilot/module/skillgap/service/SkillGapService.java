package com.careerpilot.module.skillgap.service;

import com.careerpilot.module.skillgap.dto.AnalyzeJobRequest;
import com.careerpilot.module.skillgap.dto.SkillGapReportResponse;

import java.util.List;
import java.util.UUID;

public interface SkillGapService {
    SkillGapReportResponse analyzeJobDescription(UUID userId, AnalyzeJobRequest request);
    List<SkillGapReportResponse> getAnalysisHistory(UUID userId);
    SkillGapReportResponse getAnalysisById(UUID userId, UUID analysisId);
}
