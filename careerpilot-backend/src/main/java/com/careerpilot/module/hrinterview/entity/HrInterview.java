package com.careerpilot.module.hrinterview.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "hr_interviews", indexes = {
        @Index(name = "idx_hr_interview_candidate", columnList = "candidate_user_id"),
        @Index(name = "idx_hr_interview_recruiter", columnList = "recruiter_user_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HrInterview {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "candidate_user_id", nullable = false)
    private UUID candidateUserId;

    @Column(name = "recruiter_user_id", nullable = false)
    private UUID recruiterUserId;

    @Column(name = "job_role", nullable = false, length = 100)
    private String jobRole;

    @Column(name = "interview_type", nullable = false, length = 50)
    private String interviewType; // TECHNICAL, HR, BEHAVIORAL, MIXED

    @Column(nullable = false, length = 30)
    private String difficulty; // BEGINNER, INTERMEDIATE, ADVANCED

    @Column(nullable = false, length = 30)
    @Builder.Default
    private String status = "INVITED"; // INVITED, ACCEPTED, DECLINED, COMPLETED, CANCELLED

    @Column(name = "scheduled_at")
    private LocalDateTime scheduledAt;

    @Column(name = "duration_minutes")
    private Integer durationMinutes;

    @Column(name = "meeting_provider", length = 30)
    private String meetingProvider; // GOOGLE_MEET, ZOOM, IN_APP

    @Column(name = "meeting_link", length = 500)
    private String meetingLink;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "feedback_released", nullable = false)
    @Builder.Default
    private boolean feedbackReleased = false;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;
}