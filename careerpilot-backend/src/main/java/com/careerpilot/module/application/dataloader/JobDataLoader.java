package com.careerpilot.module.application.dataloader;

import com.careerpilot.module.application.entity.Job;
import com.careerpilot.module.application.repository.JobRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class JobDataLoader implements CommandLineRunner {

    private final JobRepository jobRepository;

    @Override
    public void run(String... args) {
        if (jobRepository.count() == 0) {
            log.info("Seeding initial job listings for CareerPilot...");

            List<Job> initialJobs = List.of(
                    Job.builder()
                            .title("Senior Java Full Stack Engineer")
                            .companyName("CloudScale Systems")
                            .location("San Francisco, CA (Remote)")
                            .employmentType("FULL_TIME")
                            .salaryRange("$140,000 - $175,000")
                            .description("Seeking a Senior Full Stack Engineer experienced with Java 17, Spring Boot, Spring Security, React, and TypeScript. You will architect resilient microservices, design scalable REST APIs, and deploy on AWS with Docker and Kubernetes. Requirements: 4+ years of Java/Spring, hands-on React/Tailwind, PostgreSQL, Redis caching, and CI/CD pipelines.")
                            .build(),

                    Job.builder()
                            .title("Frontend Developer (React & TypeScript)")
                            .companyName("Nexus Innovations")
                            .location("New York, NY (Hybrid)")
                            .employmentType("FULL_TIME")
                            .salaryRange("$115,000 - $140,000")
                            .description("We are looking for a passionate Frontend Developer to build modern, responsive web applications using React, TypeScript, Vite, and Tailwind CSS. You will collaborate with UX designers, integrate RESTful APIs, and optimize performance. Requirements: Strong proficiency in JavaScript/ES6+, HTML/CSS, React state management, and Git.")
                            .build(),

                    Job.builder()
                            .title("Backend Software Engineer (Spring Boot)")
                            .companyName("FinTech Pulse")
                            .location("Austin, TX (Remote)")
                            .employmentType("FULL_TIME")
                            .salaryRange("$130,000 - $160,000")
                            .description("Join our core banking team to build robust transactional services. Tech stack: Java, Spring Boot, Spring Data JPA, PostgreSQL, Apache Kafka, and Docker. Requirements: Expertise in SQL query optimization, distributed systems, JUnit/Mockito testing, and OAuth2/JWT security.")
                            .build(),

                    Job.builder()
                            .title("Cloud DevOps & Infrastructure Engineer")
                            .companyName("Aether Cloud")
                            .location("Seattle, WA (Remote)")
                            .employmentType("FULL_TIME")
                            .salaryRange("$135,000 - $165,000")
                            .description("Help us automate, monitor, and scale cloud infrastructure on AWS and Google Cloud. Requirements: Hands-on experience with Docker, Kubernetes, Terraform, Linux scripting, GitHub Actions CI/CD, and Prometheus/Grafana monitoring.")
                            .build(),

                    Job.builder()
                            .title("Full Stack Software Engineer")
                            .companyName("Vanguard Health Tech")
                            .location("Boston, MA (Hybrid)")
                            .employmentType("FULL_TIME")
                            .salaryRange("$120,000 - $150,000")
                            .description("Design end-to-end patient care solutions. Requirements: Python/Node.js or Java, React or Vue.js, PostgreSQL, Docker, and REST API development. Strong passion for accessible UI and clean code architecture.")
                            .build(),

                    Job.builder()
                            .title("Junior Web Developer")
                            .companyName("GrowthWave Digital")
                            .location("Chicago, IL (On-site)")
                            .employmentType("INTERNSHIP")
                            .salaryRange("$65,000 - $80,000")
                            .description("Great opportunity for junior talent to learn and grow in a fast-paced environment. Requirements: Foundational knowledge of JavaScript, HTML/CSS, React, Git, and basic database concepts. Mentorship and training provided.")
                            .build()
            );

            jobRepository.saveAll(initialJobs);
            log.info("Successfully seeded {} job listings.", initialJobs.size());
        }
    }
}