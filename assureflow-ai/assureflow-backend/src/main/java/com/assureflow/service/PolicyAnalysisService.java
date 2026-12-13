package com.assureflow.service;

import com.assureflow.dto.PolicyDocumentResponse;
import com.assureflow.dto.PolicyReviewRequest;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface PolicyAnalysisService {

    List<PolicyDocumentResponse> getAllPolicies();

    PolicyDocumentResponse getPolicyById(Long id);

    PolicyDocumentResponse uploadPolicy(MultipartFile file, String policyTitle);

    PolicyDocumentResponse analyzePolicy(Long id);

    PolicyDocumentResponse reviewPolicy(Long id, PolicyReviewRequest request);
}
