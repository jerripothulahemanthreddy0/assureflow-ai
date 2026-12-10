package com.careerpilot.module.roadmap.service;

import com.careerpilot.common.exception.ResourceNotFoundException;
import com.careerpilot.module.roadmap.dto.CareerRoadmapDto;
import com.careerpilot.module.roadmap.dto.RoadmapNodeDto;
import com.careerpilot.module.roadmap.entity.CareerRoadmap;
import com.careerpilot.module.roadmap.entity.RoadmapNode;
import com.careerpilot.module.roadmap.repository.CareerRoadmapRepository;
import com.careerpilot.module.roadmap.repository.RoadmapNodeRepository;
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
public class RoadmapServiceImpl implements RoadmapService {

    private final CareerRoadmapRepository roadmapRepository;
    private final RoadmapNodeRepository nodeRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public CareerRoadmapDto getUserRoadmap(UUID userId) {
        Optional<CareerRoadmap> existing = roadmapRepository.findFirstByUserIdOrderByUpdatedAtDesc(userId);
        if (existing.isPresent()) {
            return mapToDto(existing.get());
        }
        return generateRoadmap(userId, "Full Stack Software Engineer");
    }

    @Override
    @Transactional
    public CareerRoadmapDto generateRoadmap(UUID userId, String targetRole) {
        String role = targetRole != null && !targetRole.isBlank() ? targetRole.trim() : "Full Stack Software Engineer";

        // Find existing skills for the user to pre-mark nodes as COMPLETED
        Set<String> userSkills = new HashSet<>();
        userRepository.findById(userId).ifPresent(u -> {
            if (u.getSkills() != null) {
                userSkills.addAll(u.getSkills().stream().map(s -> s.getSkillName().toLowerCase().trim()).collect(Collectors.toSet()));
            }
        });

        CareerRoadmap roadmap = CareerRoadmap.builder()
                .userId(userId)
                .targetRole(role)
                .description("Structured progression path with dependencies, milestone deliverables, and estimated effort for " + role + ".")
                .build();

        List<RoadmapNode> templateNodes = buildRoadmapTemplates(role);
        for (RoadmapNode node : templateNodes) {
            if (userSkills.contains(node.getSkillName().toLowerCase().trim())) {
                node.setStatus("COMPLETED");
            }
            roadmap.addNode(node);
        }

        updateCompletionPercentage(roadmap);

        CareerRoadmap saved = roadmapRepository.save(roadmap);
        return mapToDto(saved);
    }

    @Override
    @Transactional
    public CareerRoadmapDto updateNodeStatus(UUID userId, UUID roadmapId, UUID nodeId, String newStatus) {
        CareerRoadmap roadmap = roadmapRepository.findByIdAndUserId(roadmapId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Roadmap not found with id: " + roadmapId));

        RoadmapNode node = nodeRepository.findByIdAndRoadmapId(nodeId, roadmapId)
                .orElseThrow(() -> new ResourceNotFoundException("Roadmap step not found with id: " + nodeId));

        node.setStatus(newStatus.toUpperCase().trim());
        nodeRepository.save(node);

        updateCompletionPercentage(roadmap);
        CareerRoadmap updated = roadmapRepository.save(roadmap);

        return mapToDto(updated);
    }

    private void updateCompletionPercentage(CareerRoadmap roadmap) {
        if (roadmap.getNodes() == null || roadmap.getNodes().isEmpty()) {
            roadmap.setCompletionPercentage(0);
            return;
        }

        long completed = roadmap.getNodes().stream().filter(n -> "COMPLETED".equalsIgnoreCase(n.getStatus())).count();
        int pct = (int) Math.round((completed * 100.0) / roadmap.getNodes().size());
        roadmap.setCompletionPercentage(pct);
    }

    private List<RoadmapNode> buildRoadmapTemplates(String role) {
        List<RoadmapNode> list = new ArrayList<>();
        String r = role.toLowerCase();

        if (r.contains("front") || r.contains("react")) {
            list.add(createNode("HTML/CSS", "FOUNDATIONS", 1, 1, "None", "Build accessible, responsive landing page using semantic HTML5 and CSS grid."));
            list.add(createNode("JavaScript (ES6+)", "FOUNDATIONS", 2, 2, "HTML/CSS", "Implement async event-driven apps, closures, and promises."));
            list.add(createNode("TypeScript", "CORE", 3, 2, "JavaScript", "Convert JS apps to strict types with generics and union types."));
            list.add(createNode("React", "CORE", 4, 3, "TypeScript", "Build component architecture with hooks, custom hooks, and memoization."));
            list.add(createNode("Tailwind CSS", "CORE", 5, 1, "React", "Design responsive design system component library."));
            list.add(createNode("Next.js", "ADVANCED", 6, 2, "React", "Server-side rendering, routing, and server components."));
            list.add(createNode("REST API Integration", "ADVANCED", 7, 2, "React, Next.js", "Resilient API clients with Axios, retry backoff, and caching."));
            list.add(createNode("Unit Testing", "ARCHITECTURE", 8, 2, "React", "Automated unit tests with Jest and React Testing Library."));
        } else if (r.contains("devops") || r.contains("cloud")) {
            list.add(createNode("Linux", "FOUNDATIONS", 1, 1, "None", "Shell scripting, process management, and networking diagnostics."));
            list.add(createNode("Git", "FOUNDATIONS", 2, 1, "None", "Branching workflows, rebase conventions, and merge conflict resolution."));
            list.add(createNode("Docker", "CORE", 3, 2, "Linux", "Multi-stage container builds and compose orchestration."));
            list.add(createNode("CI/CD", "CORE", 4, 2, "Docker, Git", "Automated build, test, and container push pipelines via GitHub Actions."));
            list.add(createNode("Kubernetes", "ADVANCED", 5, 3, "Docker", "Deployments, services, ingress, and persistent volumes."));
            list.add(createNode("Terraform", "ADVANCED", 6, 2, "Cloud basics", "Infrastructure as Code for provisioning cloud networks and clusters."));
            list.add(createNode("AWS", "ADVANCED", 7, 3, "Docker, Linux", "Architect scalable VPC, ECS/EKS, RDS, and S3 architectures."));
        } else {
            // Default: Full Stack / Backend Java
            list.add(createNode("Java", "FOUNDATIONS", 1, 2, "None", "Core Java 17 syntax, OOP principles, collections framework, and streams."));
            list.add(createNode("REST API", "CORE", 2, 2, "Java", "Designing RESTful resources, HTTP status semantics, and DTO contracts."));
            list.add(createNode("Spring Boot", "CORE", 3, 3, "Java, REST API", "Spring Boot auto-configuration, dependency injection, and REST controllers."));
            list.add(createNode("Spring Data JPA", "CORE", 4, 2, "Spring Boot, SQL", "Hibernate entities, relations, repository queries, and transaction management."));
            list.add(createNode("PostgreSQL", "CORE", 5, 2, "SQL", "Relational database schema modeling, indexing, and query optimization."));
            list.add(createNode("Spring Security", "ADVANCED", 6, 2, "Spring Boot", "JWT stateless authentication filter, password hashing, and role authorization."));
            list.add(createNode("React", "CORE", 7, 3, "JavaScript/HTML", "Interactive single-page apps with React 19, hooks, and TypeScript."));
            list.add(createNode("Docker", "DEVOPS", 8, 2, "Linux basics", "Containerizing Spring Boot backend and React Vite frontend."));
            list.add(createNode("System Design", "ARCHITECTURE", 9, 3, "All Core", "High-level distributed architecture, caching, load balancing, and microservices."));
        }

        return list;
    }

    private RoadmapNode createNode(String name, String category, int order, int weeks, String prereqs, String project) {
        return RoadmapNode.builder()
                .skillName(name)
                .category(category)
                .status("PENDING")
                .orderIndex(order)
                .estimatedWeeks(weeks)
                .prerequisiteSkills(prereqs)
                .recommendedProject(project)
                .build();
    }

    private CareerRoadmapDto mapToDto(CareerRoadmap r) {
        List<RoadmapNodeDto> nodeDtos = r.getNodes() != null
                ? r.getNodes().stream().map(this::mapNodeToDto).collect(Collectors.toList())
                : Collections.emptyList();

        long completed = nodeDtos.stream().filter(n -> "COMPLETED".equalsIgnoreCase(n.getStatus())).count();

        return CareerRoadmapDto.builder()
                .id(r.getId())
                .userId(r.getUserId())
                .targetRole(r.getTargetRole())
                .description(r.getDescription())
                .completionPercentage(r.getCompletionPercentage())
                .completedNodes((int) completed)
                .totalNodes(nodeDtos.size())
                .nodes(nodeDtos)
                .createdAt(r.getCreatedAt())
                .updatedAt(r.getUpdatedAt())
                .build();
    }

    private RoadmapNodeDto mapNodeToDto(RoadmapNode n) {
        return RoadmapNodeDto.builder()
                .id(n.getId())
                .skillName(n.getSkillName())
                .category(n.getCategory())
                .status(n.getStatus())
                .orderIndex(n.getOrderIndex())
                .estimatedWeeks(n.getEstimatedWeeks())
                .prerequisiteSkills(n.getPrerequisiteSkills())
                .recommendedProject(n.getRecommendedProject())
                .build();
    }
}
