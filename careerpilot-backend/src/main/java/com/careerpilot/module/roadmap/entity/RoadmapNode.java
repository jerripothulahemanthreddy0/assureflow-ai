package com.careerpilot.module.roadmap.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.UUID;

@Entity
@Table(name = "roadmap_nodes", indexes = {
        @Index(name = "idx_node_roadmap_id", columnList = "roadmap_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RoadmapNode {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "roadmap_id", nullable = false)
    private CareerRoadmap roadmap;

    @Column(name = "skill_name", nullable = false, length = 100)
    private String skillName;

    @Column(length = 50)
    @Builder.Default
    private String category = "CORE"; // FOUNDATIONS, CORE, ADVANCED, ARCHITECTURE

    @Column(nullable = false, length = 30)
    @Builder.Default
    private String status = "PENDING"; // PENDING, IN_PROGRESS, COMPLETED

    @Column(name = "order_index", nullable = false)
    private int orderIndex;

    @Column(name = "estimated_weeks", nullable = false)
    @Builder.Default
    private int estimatedWeeks = 2;

    @Column(name = "prerequisite_skills", length = 200)
    private String prerequisiteSkills;

    @Column(name = "recommended_project", columnDefinition = "TEXT")
    private String recommendedProject;
}
