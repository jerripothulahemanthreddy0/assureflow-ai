package com.careerpilot.module.career.service;

import com.careerpilot.module.career.dto.CareerRecommendationDto;
import com.careerpilot.module.career.dto.InterviewQuestionDto;
import com.careerpilot.module.user.entity.User;
import com.careerpilot.module.user.entity.UserSkill;
import com.careerpilot.module.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CareerServiceImpl implements CareerService {

    private final UserRepository userRepository;

    private static class RoleProfile {
        String roleTitle;
        List<String> requiredSkills;
        String salaryBenchmark;
        String growthOutlook;
        List<String> defaultActions;

        RoleProfile(String roleTitle, List<String> requiredSkills, String salaryBenchmark, String growthOutlook, List<String> defaultActions) {
            this.roleTitle = roleTitle;
            this.requiredSkills = requiredSkills;
            this.salaryBenchmark = salaryBenchmark;
            this.growthOutlook = growthOutlook;
            this.defaultActions = defaultActions;
        }
    }

    private static final List<RoleProfile> ROLE_PROFILES = List.of(
            new RoleProfile(
                    "Senior Full Stack Engineer",
                    List.of("Java", "Spring Boot", "React", "TypeScript", "REST API", "PostgreSQL", "Docker", "Git"),
                    "$135,000 - $175,000",
                    "Very High (+25% growth)",
                    List.of("Deepen expertise in state management and caching", "Build full-stack microservices demo projects", "Prepare system design trade-off narratives")
            ),
            new RoleProfile(
                    "Java Backend Microservices Specialist",
                    List.of("Java", "Spring Boot", "Spring Security", "Spring Data JPA", "PostgreSQL", "Apache Kafka", "Docker", "Kubernetes", "Redis"),
                    "$140,000 - $180,000",
                    "High (+20% growth)",
                    List.of("Master event-driven architecture with Kafka", "Implement distributed tracing and Prometheus metrics", "Optimize high-volume SQL query plans")
            ),
            new RoleProfile(
                    "Frontend Architecture Specialist",
                    List.of("React", "TypeScript", "JavaScript", "HTML/CSS", "Tailwind CSS", "Next.js", "Git", "REST API"),
                    "$125,000 - $160,000",
                    "High (+18% growth)",
                    List.of("Implement robust unit tests for UI components", "Optimize Core Web Vitals and asset bundling", "Design design system component libraries")
            ),
            new RoleProfile(
                    "Cloud Platform & DevOps Engineer",
                    List.of("AWS", "Docker", "Kubernetes", "Terraform", "CI/CD", "Linux", "Git", "Python"),
                    "$145,000 - $185,000",
                    "Explosive (+28% growth)",
                    List.of("Attain AWS Certified Solutions Architect credential", "Deploy automated blue-green CI/CD deployment pipelines", "Practice infrastructure as code with Terraform")
            ),
            new RoleProfile(
                    "Data Systems & AI Application Engineer",
                    List.of("Python", "SQL", "PostgreSQL", "MongoDB", "REST API", "Docker", "Apache Kafka"),
                    "$130,000 - $170,000",
                    "Rapid Growth (+32% growth)",
                    List.of("Integrate LLM API workflows and retrieval pipelines", "Design streaming data ingestion pipelines", "Strengthen database indexing and analytics querying")
            )
    );

    private static final List<InterviewQuestionDto> PREP_QUESTIONS = List.of(
            InterviewQuestionDto.builder()
                    .id("sd-1")
                    .category("System Design")
                    .question("How would you design a scalable Job Application Tracking & Search platform?")
                    .difficulty("Advanced")
                    .keyPoints(List.of("Horizontal scaling of stateless REST services", "Database read-replicas for search queries", "Caching frequent lookups with Redis", "Asynchronous notifications via message queue"))
                    .answerFramework("Start by establishing functional and non-functional requirements. Define data models (Users, Jobs, Applications). Discuss API gateway, load balancer, service layer, database choice (PostgreSQL + Elasticsearch for fast indexing), and cache invalidation strategies.")
                    .build(),

            InterviewQuestionDto.builder()
                    .id("java-1")
                    .category("Java & Spring Boot")
                    .question("Explain how Spring Security filters authenticate requests using JWT tokens.")
                    .difficulty("Intermediate")
                    .keyPoints(List.of("OncePerRequestFilter intercepting HTTP requests", "Extracting Bearer token from Authorization header", "Verifying signature and expiry with secret key", "Setting UsernamePasswordAuthenticationToken into SecurityContextHolder"))
                    .answerFramework("Describe the filter chain order. Explain that the custom JwtAuthenticationFilter extracts the JWT, validates claims using JJWT parser, loads user details from DB or token claims, and establishes authentication in SecurityContextHolder so downstream controllers can use @AuthenticationPrincipal.")
                    .build(),

            InterviewQuestionDto.builder()
                    .id("java-2")
                    .category("Java & Spring Boot")
                    .question("What is the difference between JPA save(), flush(), and commit, and how does @Transactional work?")
                    .difficulty("Intermediate")
                    .keyPoints(List.of("save() adds entity to persistence context", "flush() sends SQL changes to DB within current transaction without committing", "commit finalizes transaction", "@Transactional manages rollback on RuntimeException"))
                    .answerFramework("Explain the persistence lifecycle, first-level caching (session/EntityManager), dirty checking mechanism, and proxy-based transaction boundaries created by Spring AOP.")
                    .build(),

            InterviewQuestionDto.builder()
                    .id("react-1")
                    .category("Frontend & React")
                    .question("How do you manage client-side state and side-effects efficiently in React 19 / TypeScript?")
                    .difficulty("Intermediate")
                    .keyPoints(List.of("useState and useReducer for local state", "Context API with memoization for auth/theme", "useEffect dependencies and cleanup", "Optimistic UI updates for responsiveness"))
                    .answerFramework("Contrast local component state vs shared global state. Explain how to avoid unnecessary re-renders using useMemo/useCallback, and how TypeScript interfaces ensure strict type contracts between backend responses and UI components.")
                    .build(),

            InterviewQuestionDto.builder()
                    .id("db-1")
                    .category("Databases & SQL")
                    .question("How do you detect and fix N+1 query problems in Hibernate/Spring Data JPA?")
                    .difficulty("Advanced")
                    .keyPoints(List.of("Lazy loading triggering individual SELECTs for each parent entity", "Using @EntityGraph or JOIN FETCH in JPQL", "DTO projections to fetch only required fields", "Batch fetching configuration"))
                    .answerFramework("Explain how fetching a collection of 50 applications can trigger 50 additional queries to fetch associated Job entities. Demonstrate how adding 'JOIN FETCH a.job' or @EntityGraph eliminates the problem by issuing a single SQL query.")
                    .build(),

            InterviewQuestionDto.builder()
                    .id("beh-1")
                    .category("Behavioral & Leadership")
                    .question("Tell me about a time you had to resolve a high-priority bug in production under tight deadlines.")
                    .difficulty("All Levels")
                    .keyPoints(List.of("Situation & Context clarity", "Task definition & ownership", "Methodical diagnostic Action taken", "Measurable Result and preventive measures instituted"))
                    .answerFramework("Use the STAR method: Situation (describe the outage/issue), Task (your specific responsibility), Action (system logs inspection, root cause discovery, hotfix, rollback strategy), and Result (downtime minimized, post-mortem, tests added to prevent recurrence).")
                    .build()
    );

    @Override
    @Transactional(readOnly = true)
    public List<CareerRecommendationDto> getCareerRecommendations(UUID userId) {
        Set<String> userSkills = new HashSet<>();
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (user.getSkills() != null) {
                userSkills = user.getSkills().stream()
                        .map(s -> s.getSkillName().trim().toLowerCase())
                        .collect(Collectors.toSet());
            }
        }

        List<CareerRecommendationDto> recommendations = new ArrayList<>();

        for (RoleProfile profile : ROLE_PROFILES) {
            List<String> matched = new ArrayList<>();
            List<String> missing = new ArrayList<>();

            for (String req : profile.requiredSkills) {
                if (userSkills.contains(req.toLowerCase())) {
                    matched.add(req);
                } else {
                    missing.add(req);
                }
            }

            int matchPercent = profile.requiredSkills.isEmpty() ? 0
                    : (int) Math.round((matched.size() * 100.0) / profile.requiredSkills.size());

            // Personalized action steps based on missing skills
            List<String> actions = new ArrayList<>();
            if (!missing.isEmpty()) {
                actions.add("Target acquiring: " + String.join(", ", missing.subList(0, Math.min(3, missing.size()))));
            }
            actions.addAll(profile.defaultActions);

            recommendations.add(CareerRecommendationDto.builder()
                    .roleTitle(profile.roleTitle)
                    .matchScore(matchPercent)
                    .matchedSkills(matched)
                    .skillsToAcquire(missing)
                    .salaryBenchmark(profile.salaryBenchmark)
                    .growthOutlook(profile.growthOutlook)
                    .recommendedActionSteps(actions)
                    .build());
        }

        // Sort by highest match score first
        recommendations.sort(Comparator.comparingInt(CareerRecommendationDto::getMatchScore).reversed());
        return recommendations;
    }

    @Override
    public List<InterviewQuestionDto> getInterviewPrepQuestions(String category) {
        if (category == null || category.isBlank() || category.equalsIgnoreCase("ALL")) {
            return PREP_QUESTIONS;
        }
        return PREP_QUESTIONS.stream()
                .filter(q -> q.getCategory().equalsIgnoreCase(category.trim()))
                .collect(Collectors.toList());
    }
}
