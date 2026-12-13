package com.assureflow.service;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

/**
 * Deterministic internal risk scoring and rule-based mitigation recommendation engine.
 * Note: Weights and thresholds are AssureFlow AI internal GRC scoring rules, not an external standard formula.
 */
@Service
public class RiskScoringService {

    public static final double PRIVACY_WEIGHT = 25.0;
    public static final double SECURITY_WEIGHT = 25.0;
    public static final double BIAS_WEIGHT = 20.0;
    public static final double HALLUCINATION_WEIGHT = 20.0;
    public static final double THIRD_PARTY_WEIGHT = 10.0;

    public double calculateTotalRiskScore(
            int privacyScore,
            int securityScore,
            int biasScore,
            int hallucinationScore,
            int thirdPartyScore) {
        validateScoreRange("privacyScore", privacyScore);
        validateScoreRange("securityScore", securityScore);
        validateScoreRange("biasScore", biasScore);
        validateScoreRange("hallucinationScore", hallucinationScore);
        validateScoreRange("thirdPartyScore", thirdPartyScore);

        double raw = (privacyScore / 5.0 * PRIVACY_WEIGHT)
                + (securityScore / 5.0 * SECURITY_WEIGHT)
                + (biasScore / 5.0 * BIAS_WEIGHT)
                + (hallucinationScore / 5.0 * HALLUCINATION_WEIGHT)
                + (thirdPartyScore / 5.0 * THIRD_PARTY_WEIGHT);

        return BigDecimal.valueOf(raw).setScale(2, RoundingMode.HALF_UP).doubleValue();
    }

    public String classifySeverity(double totalRiskScore) {
        if (totalRiskScore <= 20.0) {
            return "LOW";
        }
        if (totalRiskScore <= 40.0) {
            return "MEDIUM";
        }
        if (totalRiskScore <= 60.0) {
            return "HIGH";
        }
        return "CRITICAL";
    }

    public String generateMitigationRecommendations(
            int privacyScore,
            int securityScore,
            int biasScore,
            int hallucinationScore,
            int thirdPartyScore) {
        List<String> lines = new ArrayList<>();
        lines.add("SYSTEM-GENERATED RECOMMENDATIONS (REQUIRES HUMAN REVIEW):");

        lines.add(formatRecommendation(
                "Privacy",
                privacyScore,
                "Review data minimization, retention limits, PII masking, and role-based access controls."
        ));
        lines.add(formatRecommendation(
                "Security",
                securityScore,
                "Review authentication, authorization, encryption in transit/at rest, and vulnerability testing."
        ));
        lines.add(formatRecommendation(
                "Bias & Fairness",
                biasScore,
                "Perform fairness testing, evaluate training/prompt datasets, and monitor outcomes across relevant groups."
        ));
        lines.add(formatRecommendation(
                "Hallucination",
                hallucinationScore,
                "Introduce output validation, retrieval grounding, confidence monitoring, and human-in-the-loop review."
        ));
        lines.add(formatRecommendation(
                "Third-Party Risk",
                thirdPartyScore,
                "Review vendor security documentation, data processing agreements, and provider operational risk."
        ));

        return String.join("\n", lines);
    }

    private String formatRecommendation(String category, int score, String guidance) {
        String priority;
        if (score >= 4) {
            priority = "HIGH PRIORITY";
        } else if (score == 3) {
            priority = "MEDIUM PRIORITY";
        } else {
            priority = "STANDARD CONTROL";
        }
        return String.format("- [%s] %s (Score %d/5): %s", priority, category, score, guidance);
    }

    private void validateScoreRange(String field, int score) {
        if (score < 1 || score > 5) {
            throw new IllegalArgumentException(field + " must be between 1 and 5");
        }
    }
}
