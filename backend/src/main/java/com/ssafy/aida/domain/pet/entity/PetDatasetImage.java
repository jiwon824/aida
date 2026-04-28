package com.ssafy.aida.domain.pet.entity;

import com.ssafy.aida.domain.pet.model.PetImageGroupTag;
import com.ssafy.aida.domain.pet.model.PetLabel;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDateTime;

@Entity
@Table(name = "pet_dataset_images")
public class PetDatasetImage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dataset_id", nullable = false)
    private PetDataset dataset;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private PetLabel label;

    @Enumerated(EnumType.STRING)
    @Column(name = "group_tag", nullable = false, length = 50)
    private PetImageGroupTag groupTag;

    @Column(name = "s3_bucket", nullable = false, length = 100)
    private String s3Bucket;

    @Column(name = "s3_key", nullable = false, unique = true, length = 500)
    private String s3Key;

    @Column(name = "image_url", length = 1000)
    private String imageUrl;

    @Column(name = "original_file_name")
    private String originalFileName;

    @Column(name = "content_type", length = 100)
    private String contentType;

    @Column(name = "file_size")
    private Long fileSize;

    @Column(name = "color_tag", length = 50)
    private String colorTag;

    @Column(name = "background_tag", length = 50)
    private String backgroundTag;

    @Column(name = "pair_key", length = 255)
    private String pairKey;

    @Column(name = "data_source_type", nullable = false, length = 40)
    private String dataSourceType;

    @Column(name = "is_active", nullable = false)
    private boolean isActive = true;

    @Column(name = "created_at", nullable = false, insertable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false, insertable = false, updatable = false)
    private LocalDateTime updatedAt;

    protected PetDatasetImage() {
    }

    public PetDatasetImage(
            PetDataset dataset,
            PetLabel label,
            PetImageGroupTag groupTag,
            String s3Bucket,
            String s3Key,
            String imageUrl,
            String originalFileName,
            String contentType,
            Long fileSize,
            String colorTag,
            String backgroundTag,
            boolean isActive
    ) {
        this.dataset = dataset;
        this.label = label;
        this.groupTag = groupTag;
        this.s3Bucket = s3Bucket;
        this.s3Key = s3Key;
        this.imageUrl = imageUrl;
        this.originalFileName = originalFileName;
        this.contentType = contentType;
        this.fileSize = fileSize;
        this.colorTag = colorTag;
        this.backgroundTag = backgroundTag;
        this.pairKey = null;
        this.dataSourceType = "R1_COCOSSD";
        this.isActive = isActive;
    }

    public PetDatasetImage(
            PetDataset dataset,
            PetLabel label,
            PetImageGroupTag groupTag,
            String s3Bucket,
            String s3Key,
            String imageUrl,
            String originalFileName,
            String contentType,
            Long fileSize,
            String colorTag,
            String backgroundTag,
            String pairKey,
            String dataSourceType,
            boolean isActive
    ) {
        this.dataset = dataset;
        this.label = label;
        this.groupTag = groupTag;
        this.s3Bucket = s3Bucket;
        this.s3Key = s3Key;
        this.imageUrl = imageUrl;
        this.originalFileName = originalFileName;
        this.contentType = contentType;
        this.fileSize = fileSize;
        this.colorTag = colorTag;
        this.backgroundTag = backgroundTag;
        this.pairKey = pairKey;
        this.dataSourceType = dataSourceType;
        this.isActive = isActive;
    }

    public Long getId() {
        return id;
    }

    public PetDataset getDataset() {
        return dataset;
    }

    public PetLabel getLabel() {
        return label;
    }

    public PetImageGroupTag getGroupTag() {
        return groupTag;
    }

    public String getS3Bucket() {
        return s3Bucket;
    }

    public String getS3Key() {
        return s3Key;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public String getOriginalFileName() {
        return originalFileName;
    }

    public String getContentType() {
        return contentType;
    }

    public Long getFileSize() {
        return fileSize;
    }

    public String getColorTag() {
        return colorTag;
    }

    public String getBackgroundTag() {
        return backgroundTag;
    }

    public String getPairKey() {
        return pairKey;
    }

    public String getDataSourceType() {
        return dataSourceType;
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
