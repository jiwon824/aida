package com.ssafy.aida.domain.learningscenario.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "user_learning_scenario_progress",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_user_learning_scenario_progress_user_scenario",
                columnNames = {"user_id", "scenario_code"}
        )
)
public class UserLearningScenarioProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Enumerated(EnumType.STRING)
    @Column(name = "scenario_code", nullable = false, length = 30)
    private LearningScenarioCode scenarioCode;

    @Column(name = "is_completed", nullable = false)
    private boolean completed;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    @Column(name = "created_at", nullable = false, insertable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false, insertable = false, updatable = false)
    private LocalDateTime updatedAt;

    protected UserLearningScenarioProgress() {
    }

    public UserLearningScenarioProgress(Long userId, LearningScenarioCode scenarioCode) {
        this.userId = userId;
        this.scenarioCode = scenarioCode;
        this.completed = false;
    }

    public Long getId() {
        return id;
    }

    public Long getUserId() {
        return userId;
    }

    public LearningScenarioCode getScenarioCode() {
        return scenarioCode;
    }

    public boolean isCompleted() {
        return completed;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void markCompleted(LocalDateTime completedAt) {
        if (this.completed && this.completedAt != null) {
            return;
        }
        this.completed = true;
        this.completedAt = completedAt;
    }
}
