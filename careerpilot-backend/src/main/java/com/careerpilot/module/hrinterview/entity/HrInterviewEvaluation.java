package com.careerpilot.module.hrinterview.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "hr_interview_evaluations", indexes = {
        @Index(name = "idx_hr_eval_interview", columnList = "interview_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HrInterviewEvaluation {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "interview_id", nullable = false)
    private UUID interviewId;

    @Column(name = "recruiter_user_id", nullable = false)
    private UUID recruiterUserId;

    @Column(name = "overall_score", nullable = false)
    private Integer overallScore; // 0-100 (matches MockInterviewSession.overallScore)

    @Column(name = "technical_score")
    private Integer technicalScore; // 0-10 (matches AnswerEvaluationDto.score)

    @Column(name = "communication_score")
    private Integer communicationScore; // 0-10

    @Column(name = "culture_score")
    private Integer cultureScore; // 0-10

    @Column(columnDefinition = "TEXT")
    private String strengths;

    @Column(columnDefinition = "TEXT")
    private String improvements;

    @Column(columnDefinition = "TEXT")
    private String feedback;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
}