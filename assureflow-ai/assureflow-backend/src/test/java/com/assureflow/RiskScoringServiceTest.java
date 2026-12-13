package com.assureflow;

import com.assureflow.service.RiskScoringService;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class RiskScoringServiceTest {

    private final RiskScoringService scoringService = new RiskScoringService();

    @Test
    void calculatesMinimumAndMaximumWeightedScores() {
        double minScore = scoringService.calculateTotalRiskScore(1, 1, 1, 1, 1);
        assertEquals(20.00, minScore);
        assertEquals("LOW", scoringService.classifySeverity(minScore));

        double maxScore = scoringService.calculateTotalRiskScore(5, 5, 5, 5, 5);
        assertEquals(100.00, maxScore);
        assertEquals("CRITICAL", scoringService.classifySeverity(maxScore));
    }

    @Test
    void calculatesWeightedScoreAndClassifiesAllSeverityTiers() {
        // (2/5*25) + (2/5*25) + (2/5*20) + (1/5*20) + (1/5*10) = 10 + 10 + 8 + 4 + 2 = 34.00
        double mediumScore = scoringService.calculateTotalRiskScore(2, 2, 2, 1, 1);
        assertEquals(34.00, mediumScore);
        assertEquals("MEDIUM", scoringService.classifySeverity(mediumScore));

        // (3/5*25) + (3/5*25) + (3/5*20) + (2/5*20) + (2/5*10) = 15 + 15 + 12 + 8 + 4 = 54.00
        double highScore = scoringService.calculateTotalRiskScore(3, 3, 3, 2, 2);
        assertEquals(54.00, highScore);
        assertEquals("HIGH", scoringService.classifySeverity(highScore));

        // (4/5*25) + (4/5*25) + (3/5*20) + (3/5*20) + (2/5*10) = 20 + 20 + 12 + 12 + 4 = 68.00
        double criticalScore = scoringService.calculateTotalRiskScore(4, 4, 3, 3, 2);
        assertEquals(68.00, criticalScore);
        assertEquals("CRITICAL", scoringService.classifySeverity(criticalScore));
    }

    @Test
    void rejectsScoresOutsideOneToFiveRange() {
        assertThrows(IllegalArgumentException.class,
                () -> scoringService.calculateTotalRiskScore(0, 3, 3, 3, 3));
        assertThrows(IllegalArgumentException.class,
                () -> scoringService.calculateTotalRiskScore(3, 6, 3, 3, 3));
        assertThrows(IllegalArgumentException.class,
                () -> scoringService.calculateTotalRiskScore(3, 3, 0, 3, 3));
        assertThrows(IllegalArgumentException.class,
                () -> scoringService.calculateTotalRiskScore(3, 3, 3, 6, 3));
        assertThrows(IllegalArgumentException.class,
                () -> scoringService.calculateTotalRiskScore(3, 3, 3, 3, 0));
    }

    @Test
    void generatesRuleBasedMitigationRecommendationsWithHumanReviewLabel() {
        String recs = scoringService.generateMitigationRecommendations(5, 3, 1, 4, 2);
        assertTrue(recs.contains("SYSTEM-GENERATED RECOMMENDATIONS (REQUIRES HUMAN REVIEW)"));
        assertTrue(recs.contains("[HIGH PRIORITY] Privacy (Score 5/5)"));
        assertTrue(recs.contains("[MEDIUM PRIORITY] Security (Score 3/5)"));
        assertTrue(recs.contains("[STANDARD CONTROL] Bias & Fairness (Score 1/5)"));
        assertTrue(recs.contains("[HIGH PRIORITY] Hallucination (Score 4/5)"));
        assertTrue(recs.contains("[STANDARD CONTROL] Third-Party Risk (Score 2/5)"));
    }
}
