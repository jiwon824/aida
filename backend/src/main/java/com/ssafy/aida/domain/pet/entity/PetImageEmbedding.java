package com.ssafy.aida.domain.pet.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDateTime;

@Entity
@Table(name = "pet_image_embeddings")
public class PetImageEmbedding {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "image_id", nullable = false)
    private PetDatasetImage image;

    @Column(name = "round", nullable = false, length = 20)
    private String round;

    @Column(name = "preprocess_profile", nullable = false, length = 50)
    private String preprocessProfile;

    @Column(name = "augment_type", nullable = false, length = 30)
    private String augmentType;

    @Column(name = "model_name", nullable = false, length = 50)
    private String modelName;

    @Column(name = "model_version", nullable = false, length = 50)
    private String modelVersion;

    @Column(name = "vector_dim", nullable = false)
    private Integer vectorDim;

    @Column(name = "embedding", nullable = false, columnDefinition = "JSONB")
    private String embedding;

    @Column(name = "is_active", nullable = false)
    private boolean isActive = true;

    @Column(name = "created_at", nullable = false, insertable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false, insertable = false, updatable = false)
    private LocalDateTime updatedAt;

    protected PetImageEmbedding() {
    }

    public PetImageEmbedding(
            PetDatasetImage image,
            String round,
            String preprocessProfile,
            String augmentType,
            String modelName,
            String modelVersion,
            Integer vectorDim,
            String embedding,
            boolean isActive
    ) {
        this.image = image;
        this.round = round;
        this.preprocessProfile = preprocessProfile;
        this.augmentType = augmentType;
        this.modelName = modelName;
        this.modelVersion = modelVersion;
        this.vectorDim = vectorDim;
        this.embedding = embedding;
        this.isActive = isActive;
    }

    public Long getId() {
        return id;
    }

    public PetDatasetImage getImage() {
        return image;
    }

    public String getRound() {
        return round;
    }

    public String getPreprocessProfile() {
        return preprocessProfile;
    }

    public String getAugmentType() {
        return augmentType;
    }

    public String getModelName() {
        return modelName;
    }

    public String getModelVersion() {
        return modelVersion;
    }

    public Integer getVectorDim() {
        return vectorDim;
    }

    public String getEmbedding() {
        return embedding;
    }

    public boolean getIsActive() {
        return isActive;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
