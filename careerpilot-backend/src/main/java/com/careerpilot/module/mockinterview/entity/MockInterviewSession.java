package com.careerpilot.module.mockinterview.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "mock_interview_sessions", indexes = {
        @Index(name = "idx_mock_session_user_id", columnList = "user_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MockInterviewSession {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(name = "target_role", nullable = false, length = 100)
    private String targetRole;

    @Column(name = "interview_type", nullable = false, length = 50)
    private String interviewType; // TECHNICAL, BEHAVIORAL, SYSTEM_DESIGN

    @Column(nullable = false, length = 30)
    private String difficulty; // JUNIOR, MID, SENIOR

    @Column(nullable = false, length = 30)
    @Builder.Default
    private String status = "IN_PROGRESS"; // IN_PROGRESS, COMPLETED, ABANDONED

    @Column(name = "current_question_index", nullable = false)
    @Builder.Default
    private int currentQuestionIndex = 1;

    @Column(name = "total_questions", nullable = false)
    @Builder.Default
    private int totalQuestions = 5;

    @Column(name = "overall_score")
    private Integer overallScore; // 0-100

    @Column(name = "feedback_summary", columnDefinition = "TEXT")
    private String feedbackSummary;

    @Column(name = "strengths_text", columnDefinition = "TEXT")
    private String strengthsText;

    @Column(name = "weaknesses_text", columnDefinition = "TEXT")
    private String weaknessesText;

    @OneToMany(mappedBy = "session", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @OrderBy("createdAt ASC")
    @Builder.Default
    private List<MockInterviewMessage> messages = new ArrayList<>();

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    public void addMessage(MockInterviewMessage msg) {
        messages.add(msg);
        msg.setSession(this);
    }
}
