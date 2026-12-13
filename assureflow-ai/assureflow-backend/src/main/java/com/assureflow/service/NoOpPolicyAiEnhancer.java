package com.assureflow.service;

import com.assureflow.dto.PolicyFindingDto;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

/**
 * Default no-op enhancer used when no external LLM provider is configured.
 * Never fabricates AI-generated findings.
 */
@Service
public class NoOpPolicyAiEnhancer implements PolicyAiEnhancer {

    @Override
    public boolean isConfigured() {
        return false;
    }

    @Override
    public Optional<String> generateOptionalAdvisory(
            String policyTitle,
            String extractedText,
            List<PolicyFindingDto> ruleFindings) {
        return Optional.empty();
    }
}
