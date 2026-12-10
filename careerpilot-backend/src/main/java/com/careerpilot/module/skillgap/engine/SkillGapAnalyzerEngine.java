package com.careerpilot.module.skillgap.engine;

import org.springframework.stereotype.Component;

import java.util.*;
import java.util.regex.Pattern;

@Component
public class SkillGapAnalyzerEngine {

    // Canonical display name -> Aliases & search tokens (all lowercase)
    private static final Map<String, List<String>> SKILL_DICTIONARY = new LinkedHashMap<>();

    static {
        // Multi-word skills prioritized first to prevent partial matching
        addSkill("Spring Boot", "spring boot", "springboot");
        addSkill("REST API", "rest api", "rest apis", "restful api", "restful apis", "restful web services");
        addSkill("Spring Data JPA", "spring data jpa", "spring data", "data jpa");
        addSkill("Spring Security", "spring security");
        addSkill("Microservices", "microservices", "microservice", "micro-service", "micro-services");
        addSkill("Unit Testing", "unit testing", "unit tests", "junit", "mockito");
        addSkill("CI/CD", "ci/cd", "cicd", "continuous integration", "continuous deployment");
        addSkill("AWS", "aws", "amazon web services");
        addSkill("Google Cloud", "gcp", "google cloud", "google cloud platform");
        addSkill("Microsoft Azure", "azure", "microsoft azure");
        addSkill("PostgreSQL", "postgresql", "postgres", "psql");
        addSkill("MySQL", "mysql");
        addSkill("MongoDB", "mongodb", "mongo");
        addSkill("Apache Kafka", "kafka", "apache kafka");
        addSkill("RabbitMQ", "rabbitmq");
        addSkill("Redis", "redis");
        addSkill("Elasticsearch", "elasticsearch", "elastic search");
        addSkill("Docker", "docker", "containerization", "containers");
        addSkill("Kubernetes", "kubernetes", "k8s");
        addSkill("Terraform", "terraform");
        addSkill("GraphQL", "graphql");
        addSkill("Java", "java", "core java", "java 17", "java 21", "java 8", "java 11");
        addSkill("Python", "python", "python3");
        addSkill("TypeScript", "typescript", "ts");
        addSkill("JavaScript", "javascript", "js", "es6");
        addSkill("React", "react", "react.js", "reactjs");
        addSkill("Next.js", "next.js", "nextjs");
        addSkill("Node.js", "node.js", "nodejs", "node");
        addSkill("Angular", "angular", "angularjs");
        addSkill("Vue.js", "vue.js", "vue", "vuejs");
        addSkill("Tailwind CSS", "tailwind", "tailwindcss", "tailwind css");
        addSkill("HTML/CSS", "html", "html5", "css", "css3");
        addSkill("Git", "git", "github", "gitlab", "bitbucket");
        addSkill("Hibernate", "hibernate", "jpa");
        addSkill("Maven", "maven");
        addSkill("Gradle", "gradle");
        addSkill("Linux", "linux", "unix", "bash", "shell scripting");
        addSkill("Agile/Scrum", "agile", "scrum", "kanban");
        addSkill("SQL", "sql", "rdbms", "relational database");
        addSkill("NoSQL", "nosql");
        addSkill("System Design", "system design", "distributed systems", "software architecture");
        addSkill("OAuth2", "oauth", "oauth2", "jwt", "json web token");
        addSkill("C++", "c++", "cpp");
        addSkill("C#", "c#", "csharp", ".net", "dotnet", "asp.net");
        addSkill("Go", "golang", "go programming");
        addSkill("Rust", "rust");
    }

    private static void addSkill(String canonicalName, String... aliases) {
        List<String> list = new ArrayList<>();
        list.add(canonicalName.toLowerCase());
        for (String alias : aliases) {
            String lower = alias.toLowerCase();
            if (!list.contains(lower)) {
                list.add(lower);
            }
        }
        SKILL_DICTIONARY.put(canonicalName, list);
    }

    public record AnalysisResult(
            Set<String> extractedRequiredSkills,
            Set<String> matchedSkills,
            Set<String> missingSkills,
            double matchPercentage) {
    }

    public AnalysisResult analyze(String jobDescriptionText, Collection<String> rawUserSkills) {
        if (jobDescriptionText == null || jobDescriptionText.isBlank()) {
            return new AnalysisResult(Collections.emptySet(), Collections.emptySet(), Collections.emptySet(), 0.0);
        }

        // Clean sentence punctuation while preserving tech identifiers like c++, c#,
        // .net, node.js, ci/cd
        String text = " " + jobDescriptionText.toLowerCase() + " ";
        text = text.replaceAll("\\.(?=\\s|$)", " ");
        text = text.replaceAll("[,;:!?()\\[\\]{}\"\'`~*]", " ");
        text = text.replaceAll("\\s+", " ");

        // 1. Extract required skills from Job Description based on dictionary
        Set<String> extractedRequired = new LinkedHashSet<>();

        for (Map.Entry<String, List<String>> entry : SKILL_DICTIONARY.entrySet()) {
            String canonicalName = entry.getKey();
            for (String alias : entry.getValue()) {
                String regex = "(?i)(^|[^a-zA-Z0-9+#/.-])" + Pattern.quote(alias) + "([^a-zA-Z0-9+#/.-]|$)";
                if (Pattern.compile(regex).matcher(text).find()) {
                    extractedRequired.add(canonicalName);
                    break;
                }
            }
        }

        if (extractedRequired.isEmpty()) {
            return new AnalysisResult(Collections.emptySet(), Collections.emptySet(), Collections.emptySet(), 0.0);
        }

        // 2. Normalize User's registered skills to canonical dictionary names
        Set<String> canonicalUserSkills = new LinkedHashSet<>();
        if (rawUserSkills != null) {
            for (String rawUserSkill : rawUserSkills) {
                if (rawUserSkill == null || rawUserSkill.isBlank())
                    continue;
                String userSkillLower = rawUserSkill.trim().toLowerCase();
                boolean resolved = false;

                for (Map.Entry<String, List<String>> entry : SKILL_DICTIONARY.entrySet()) {
                    if (entry.getValue().contains(userSkillLower) || entry.getKey().equalsIgnoreCase(userSkillLower)) {
                        canonicalUserSkills.add(entry.getKey());
                        resolved = true;
                        break;
                    }
                }
                if (!resolved) {
                    canonicalUserSkills.add(rawUserSkill.trim());
                }
            }
        }

        // 3. Compute Matched & Missing Skills
        Set<String> matched = new LinkedHashSet<>();
        Set<String> missing = new LinkedHashSet<>();

        for (String req : extractedRequired) {
            boolean isMatched = false;
            for (String userSkill : canonicalUserSkills) {
                if (req.equalsIgnoreCase(userSkill)) {
                    isMatched = true;
                    break;
                }
            }
            if (isMatched) {
                matched.add(req);
            } else {
                missing.add(req);
            }
        }

        // 4. Calculate Percentage: (Matched / Required) * 100
        double percentage = (matched.size() * 100.0) / extractedRequired.size();
        percentage = Math.round(percentage * 10.0) / 10.0;

        return new AnalysisResult(extractedRequired, matched, missing, percentage);
    }
}
