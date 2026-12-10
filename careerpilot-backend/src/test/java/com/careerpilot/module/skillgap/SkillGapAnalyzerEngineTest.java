package com.careerpilot.module.skillgap;

import com.careerpilot.module.skillgap.engine.SkillGapAnalyzerEngine;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class SkillGapAnalyzerEngineTest {

    private SkillGapAnalyzerEngine engine;

    @BeforeEach
    void setUp() {
        engine = new SkillGapAnalyzerEngine();
    }

    @Test
    @DisplayName("Should accurately match skills and compute percentage matching project specification")
    void testExactSpecificationScenario() {
        // Given the prompt's exact scenario:
        String jobDescription = "We are hiring a Java Backend Developer. " +
                "Required Skills: Java, Spring Boot, Hibernate, MySQL, REST API, Microservices, Docker, AWS, Git.";

        List<String> userSkills = List.of(
                "Java", "Spring Boot", "Hibernate", "MySQL", "REST API", "Git"
        );

        // When
        SkillGapAnalyzerEngine.AnalysisResult result = engine.analyze(jobDescription, userSkills);

        // Then
        assertNotNull(result);
        assertEquals(9, result.extractedRequiredSkills().size(), "Should extract 9 canonical skills");
        assertEquals(6, result.matchedSkills().size(), "6 skills should match");
        assertEquals(3, result.missingSkills().size(), "3 skills should be missing");
        assertEquals(66.7, result.matchPercentage(), 0.1, "Match percentage should be 66.7%");

        // Verify missing skills
        assertTrue(result.missingSkills().contains("Microservices"));
        assertTrue(result.missingSkills().contains("Docker"));
        assertTrue(result.missingSkills().contains("AWS"));

        // Verify matched skills
        assertTrue(result.matchedSkills().contains("Java"));
        assertTrue(result.matchedSkills().contains("Spring Boot"));
        assertTrue(result.matchedSkills().contains("Hibernate"));
        assertTrue(result.matchedSkills().contains("MySQL"));
        assertTrue(result.matchedSkills().contains("REST API"));
        assertTrue(result.matchedSkills().contains("Git"));
    }

    @Test
    @DisplayName("Should resolve aliases such as springboot, k8s, postgresql, and psql correctly")
    void testAliasResolution() {
        String jobDescription = "Looking for a fullstack developer with springboot, k8s, postgres, and reactjs experience.";
        List<String> userSkills = List.of("Spring Boot", "PostgreSQL");

        SkillGapAnalyzerEngine.AnalysisResult result = engine.analyze(jobDescription, userSkills);

        assertEquals(4, result.extractedRequiredSkills().size());
        assertEquals(2, result.matchedSkills().size());
        assertEquals(2, result.missingSkills().size());
        assertEquals(50.0, result.matchPercentage(), 0.1);

        assertTrue(result.matchedSkills().contains("Spring Boot"));
        assertTrue(result.matchedSkills().contains("PostgreSQL"));
        assertTrue(result.missingSkills().contains("Kubernetes"));
        assertTrue(result.missingSkills().contains("React"));
    }

    @Test
    @DisplayName("Should return 0% when no user skills are present")
    void testEmptyUserSkills() {
        String jobDescription = "Requires Java, Python, and Docker.";
        SkillGapAnalyzerEngine.AnalysisResult result = engine.analyze(jobDescription, List.of());

        assertEquals(3, result.extractedRequiredSkills().size());
        assertEquals(0, result.matchedSkills().size());
        assertEquals(3, result.missingSkills().size());
        assertEquals(0.0, result.matchPercentage());
    }
}
