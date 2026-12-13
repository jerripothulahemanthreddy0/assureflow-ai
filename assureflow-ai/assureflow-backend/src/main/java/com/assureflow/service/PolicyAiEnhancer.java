package com.assureflow.service;

import com.assureflow.dto.PolicyFindingDto;

import java.util.List;
import java.util.Optional;

/**
 * Clean abstraction for optional future LLM (e.g. Gemini) policy analysis enhancement.
 * Basic rule-based policy analysis does not require any LLM API key.
 */
public interface PolicyAiEnhancer {

    boolean isConfigured();

    Optional<String> generateOptionalAdvisory(
            String policyTitle,
            String extractedText,
            List<PolicyFindingDto> ruleFindings);
}
