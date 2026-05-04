package com.ssafy.aida.domain.rag.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;

@Entity
@Table(name = "rag_knowledge_cards")
public class RagKnowledgeCard {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "code", nullable = false, unique = true, length = 100)
    private String code;

    @Column(name = "owner_type", nullable = false, length = 30)
    private String ownerType;

    @Column(name = "owner_name", length = 50)
    private String ownerName;

    @Column(name = "user_id")
    private Long userId;

    @Column(name = "scenario_code", nullable = false, length = 50)
    private String scenarioCode;

    @Column(name = "source_type", nullable = false, length = 30)
    private String sourceType;

    @Column(name = "source_id")
    private Long sourceId;

    @Column(name = "title", nullable = false, length = 100)
    private String title;

    @Column(name = "content", nullable = false)
    private String content;

    @Column(name = "is_active", nullable = false)
    private boolean active = true;

    @Column(name = "created_at", nullable = false, insertable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false, insertable = false, updatable = false)
    private LocalDateTime updatedAt;

    protected RagKnowledgeCard() {
    }

    public RagKnowledgeCard(
            String code,
            String ownerType,
            String ownerName,
            Long userId,
            String scenarioCode,
            String sourceType,
            Long sourceId,
            String title,
            String content
    ) {
        this.code = code;
        this.ownerType = ownerType;
        this.ownerName = ownerName;
        this.userId = userId;
        this.scenarioCode = scenarioCode;
        this.sourceType = sourceType;
        this.sourceId = sourceId;
        this.title = title;
        this.content = content;
        this.active = true;
    }

    public void updateContent(String content) {
        this.content = content;
    }

    public void updateSourceId(Long sourceId) {
        this.sourceId = sourceId;
    }

    public Long getId() {
        return id;
    }

    public String getCode() {
        return code;
    }

    public String getOwnerType() {
        return ownerType;
    }

    public String getOwnerName() {
        return ownerName;
    }

    public Long getUserId() {
        return userId;
    }

    public String getScenarioCode() {
        return scenarioCode;
    }

    public String getSourceType() {
        return sourceType;
    }

    public Long getSourceId() {
        return sourceId;
    }

    public String getTitle() {
        return title;
    }

    public String getContent() {
        return content;
    }

    public boolean isActive() {
        return active;
    }
}
