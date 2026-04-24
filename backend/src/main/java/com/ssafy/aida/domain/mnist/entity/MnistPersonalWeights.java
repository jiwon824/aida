package com.ssafy.aida.domain.mnist.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "mnist_personal_weights")
public class MnistPersonalWeights {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false, unique = true)
    private Long userId;

    @Column(name = "weights_json", nullable = false, columnDefinition = "TEXT")
    private String weightsJson;

    @Column(name = "best_accuracy", precision = 5, scale = 2)
    private BigDecimal bestAccuracy;

    @Column(name = "created_at", nullable = false, insertable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false, insertable = false, updatable = false)
    private LocalDateTime updatedAt;

    protected MnistPersonalWeights() {
    }

    public MnistPersonalWeights(
            Long userId,
            String weightsJson,
            BigDecimal bestAccuracy
    ) {
        this.userId = userId;
        this.weightsJson = weightsJson;
        this.bestAccuracy = bestAccuracy;
    }

    public Long getId() {
        return id;
    }

    public Long getUserId() {
        return userId;
    }

    public String getWeightsJson() {
        return weightsJson;
    }

    public BigDecimal getBestAccuracy() {
        return bestAccuracy;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void update(String weightsJson, BigDecimal bestAccuracy) {
        this.weightsJson = weightsJson;
        this.bestAccuracy = bestAccuracy;
    }
}
