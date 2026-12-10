package com.careerpilot.module.interview.entity;

import com.careerpilot.module.application.entity.JobApplication;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "interviews", indexes = {
        @Index(name = "idx_interview_user_id", columnList = "user_id"),
        @Index(name = "idx_interview_app_id", columnList = "application_id"),
        @Index(name = "idx_interview_time", columnList = "scheduled_time")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Interview {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "application_id", nullable = false)
    @JsonIgnore
    private JobApplication application;

    @Column(name = "scheduled_time", nullable = false)
    private LocalDateTime scheduledTime;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    @Builder.Default
    private InterviewType interviewType = InterviewType.TECHNICAL;

    @Column(length = 100)
    private String roundName;

    @Column(length = 255)
    private String meetingLink;

    @Column(length = 150)
    private String interviewerInfo;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(length = 30)
    @Builder.Default
    private String outcome = "PENDING"; // PENDING, PASSED, FAILED

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
