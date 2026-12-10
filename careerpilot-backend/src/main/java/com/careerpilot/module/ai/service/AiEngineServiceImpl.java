package com.careerpilot.module.ai.service;

import com.careerpilot.module.mockinterview.dto.AnswerEvaluationDto;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.*;

@Slf4j
@Service
public class AiEngineServiceImpl implements AiEngineService {

    @Value("${app.ai.provider:none}")
    private String aiProvider;

    @Value("${app.ai.api-key:none}")
    private String aiApiKey;

    @Override
    public boolean isExternalProviderConfigured() {
        return StringUtils.hasText(aiApiKey) && !"none".equalsIgnoreCase(aiApiKey.trim());
    }

    @Override
    public String generateFirstQuestion(String role, String difficulty, String interviewType) {
        String type = interviewType != null ? interviewType.toUpperCase() : "TECHNICAL";
        String diff = difficulty != null ? difficulty.toUpperCase() : "MID";

        if ("BEHAVIORAL".equalsIgnoreCase(type)) {
            return "Welcome to your interview. Let's start with a foundational behavioral question: Can you describe a recent project where you faced a significant technical roadblock, how you approached resolving it, and what you learned?";
        } else if ("SYSTEM_DESIGN".equalsIgnoreCase(type)) {
            if ("SENIOR".equalsIgnoreCase(diff)) {
                return "Welcome to your System Design round. Let's design a globally distributed URL shortening service (like Bitly) supporting 100M daily active users. How would you structure the high-level architecture, database choice, and unique key generation?";
            } else {
                return "Welcome. Let's begin our System Design session: How would you design a rate limiter for an API gateway handling multi-tenant client requests? What algorithms and storage would you consider?";
            }
        } else {
            // TECHNICAL
            if (role.toLowerCase().contains("java") || role.toLowerCase().contains("backend")) {
                if ("SENIOR".equalsIgnoreCase(diff)) {
                    return "Welcome to your Technical interview for " + role + ". Let's start deep: How does the Spring framework manage transactional boundaries across multiple microservices or distributed databases, and what are the trade-offs between Two-Phase Commit (2PC) and the Saga pattern?";
                } else {
                    return "Welcome to your Technical interview. To begin, could you explain the internal working mechanism of a Java ConcurrentHashMap compared to a synchronized Map, specifically addressing thread safety and lock striping?";
                }
            } else if (role.toLowerCase().contains("front") || role.toLowerCase().contains("react")) {
                return "Welcome to your Technical round for " + role + ". Can you explain how the React reconciliation algorithm and Virtual DOM diffing work, and how you optimize large component trees to eliminate unnecessary re-renders?";
            } else {
                return "Welcome to your interview for " + role + ". Could you explain how you design resilient RESTful APIs with idempotent operations, robust error schemas, and proper HTTP status contracts?";
            }
        }
    }

    @Override
    public String generateFollowUpQuestion(String role, String difficulty, String interviewType, int questionIndex, String previousQuestion, String previousAnswer) {
        String type = interviewType != null ? interviewType.toUpperCase() : "TECHNICAL";

        if ("BEHAVIORAL".equalsIgnoreCase(type)) {
            switch (questionIndex) {
                case 2:
                    return "Following up on that: Tell me about a scenario where you strongly disagreed with a product manager or team lead regarding a technical decision. How did you navigate that disagreement constructively?";
                case 3:
                    return "Under tight sprint deadlines or production outages, how do you prioritize competing critical tasks while maintaining code quality and testing standards?";
                case 4:
                default:
                    return "Looking back over your engineering career so far, what is one architectural or implementation mistake you made in production, and what systematic safeguards did you implement afterward?";
            }
        } else if ("SYSTEM_DESIGN".equalsIgnoreCase(type)) {
            switch (questionIndex) {
                case 2:
                    return "Building upon your previous architecture: How would you handle cache invalidation and database read/write replication lags to ensure consistency across geographical regions?";
                case 3:
                    return "If one of your downstream dependent services experiences sudden cascading latency spikes, what fault tolerance mechanisms (such as Circuit Breakers, Bulkheads, or Retry with Backoff) would you configure?";
                case 4:
                default:
                    return "Finally, how would you design telemetry, observability, and distributed tracing across this system to monitor 99.9th percentile latencies?";
            }
        } else {
            // TECHNICAL
            switch (questionIndex) {
                case 2:
                    return "Good. Moving to concurrency and data persistence: How does database connection pooling (such as HikariCP) operate under high load, and what causes connection starvation or deadlock in relational transactions?";
                case 3:
                    return "Let's discuss security and authentication: In a stateless REST service using JWTs, how do you handle token revocation, refresh token rotation, and protect against Cross-Site Request Forgery (CSRF) and replay attacks?";
                case 4:
                default:
                    return "To wrap up our technical deep dive: How do you design comprehensive automated testing suites (combining unit, integration with Testcontainers, and contract tests) to guarantee zero regressions in CI/CD pipelines?";
            }
        }
    }

    @Override
    public AnswerEvaluationDto evaluateCandidateAnswer(String role, String difficulty, String interviewType, String question, String answer) {
        if (!StringUtils.hasText(answer) || answer.trim().length() < 20) {
            return AnswerEvaluationDto.builder()
                    .score(3)
                    .feedback("The response was overly brief and did not provide sufficient technical depth or concrete examples.")
                    .technicalStrengths(List.of("Basic responsiveness"))
                    .areasForImprovement(List.of("Elaborate on specific architectural mechanisms and concrete code examples", "Structure answers using problem, solution, and outcome"))
                    .suggestedKeyPoints("Provide concrete implementation details, edge-case handling, and performance trade-offs.")
                    .build();
        }

        String lower = answer.toLowerCase();
        int score = 6; // baseline for articulate response
        List<String> strengths = new ArrayList<>();
        List<String> improvements = new ArrayList<>();

        // Detect structural keywords
        boolean mentionsTradeoffs = lower.contains("trade-off") || lower.contains("tradeoff") || lower.contains("however") || lower.contains("alternative");
        boolean mentionsScale = lower.contains("scale") || lower.contains("performance") || lower.contains("latency") || lower.contains("throughput");
        boolean mentionsSecurity = lower.contains("security") || lower.contains("token") || lower.contains("auth") || lower.contains("validation");
        boolean mentionsTesting = lower.contains("test") || lower.contains("mock") || lower.contains("verify") || lower.contains("assert");
        boolean mentionsSTAR = lower.contains("situation") || lower.contains("result") || lower.contains("action") || lower.contains("outcome");

        if (answer.length() > 250) {
            score += 1;
            strengths.add("Thorough, detailed explanation showing solid conceptual grasp.");
        }
        if (mentionsTradeoffs) {
            score += 1;
            strengths.add("Demonstrated mature engineering mindset by acknowledging technical trade-offs.");
        }
        if (mentionsScale) {
            score += 1;
            strengths.add("Integrated scalability and performance considerations into the solution.");
        }
        if (mentionsSecurity || mentionsTesting || mentionsSTAR) {
            score += 1;
            strengths.add("Highlighted production rigor, resilience, or structured behavioral outcomes.");
        }

        score = Math.min(score, 10);

        if (score < 8) {
            improvements.add("Elaborate more deeply on failure scenarios, edge cases, and concrete performance numbers.");
        }
        if (!mentionsTradeoffs) {
            improvements.add("Explicitly discuss alternative design options and explain why your chosen approach was superior.");
        }
        if (improvements.isEmpty()) {
            improvements.add("Continue articulating system design boundaries and quantifiable impact metrics.");
        }

        String feedback = String.format(
                "Score: %d/10. %s",
                score,
                score >= 8
                        ? "Excellent technical clarity. Your explanation effectively addressed core mechanics and demonstrated real-world production awareness."
                        : score >= 6
                        ? "Good foundational explanation. To reach a Senior rating, strengthen your answer by elaborating on edge cases and architectural trade-offs."
                        : "Adequate initial thought, but requires more technical specifics and concrete engineering terminology."
        );

        return AnswerEvaluationDto.builder()
                .score(score)
                .feedback(feedback)
                .technicalStrengths(strengths)
                .areasForImprovement(improvements)
                .suggestedKeyPoints("Structure: 1. Core definition, 2. How it works under the hood, 3. Real-world example, 4. Trade-offs.")
                .build();
    }

    @Override
    public String generateFinalReportSummary(String role, List<AnswerEvaluationDto> evaluations, int overallScore) {
        if (overallScore >= 80) {
            return "Strong Performance: Candidate demonstrated advanced technical fluency, structured problem decomposition, and clear familiarity with production standards suitable for " + role + ".";
        } else if (overallScore >= 60) {
            return "Solid Intermediate Candidate: Demonstrated sound understanding of fundamental concepts for " + role + ", but should practice deeper architectural trade-off discussions and edge-case resilience.";
        } else {
            return "Foundational Level: Candidate shows enthusiasm and basic comprehension, but needs targeted preparation in technical depth, system metrics, and structured answer communication.";
        }
    }
}
