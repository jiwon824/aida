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

    @Column(name = "base_model_version", nullable = false, length = 100)
    private String baseModelVersion;

    @Column(name = "weights_data", nullable = false, columnDefinition = "TEXT")
    private String weightsData;

    @Column(name = "sample_count", nullable = false)
    private Integer sampleCount;

    @Column(name = "accuracy_after", precision = 5, scale = 2)
    private BigDecimal accuracyAfter;

    @Column(name = "created_at", nullable = false, insertable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false, insertable = false, updatable = false)
    private LocalDateTime updatedAt;

    protected MnistPersonalWeights() {
    }

    public MnistPersonalWeights(
            Long userId,
            String baseModelVersion,
            String weightsData,
            Integer sampleCount,
            BigDecimal accuracyAfter
    ) {
        this.userId = userId;
        this.baseModelVersion = baseModelVersion;
        this.weightsData = weightsData;
        this.sampleCount = sampleCount;
        this.accuracyAfter = accuracyAfter;
    }

    public Long getId() {
        return id;
    }

    public Long getUserId() {
        return userId;
    }

    public String getBaseModelVersion() {
        return baseModelVersion;
    }

    public String getWeightsData() {
        return weightsData;
    }

    public Integer getSampleCount() {
        return sampleCount;
    }

    public BigDecimal getAccuracyAfter() {
        return accuracyAfter;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
