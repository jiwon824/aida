package com.ssafy.aida.domain.rag.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;

@Entity
@Table(name = "rag_user_preference_cards")
public class RagUserPreferenceCard {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false, unique = true)
    private Long userId;

    @Column(name = "favorite_color", nullable = false, length = 50)
    private String favoriteColor;

    @Column(name = "favorite_food", nullable = false, length = 50)
    private String favoriteFood;

    @Column(name = "yesterday_food", nullable = false, length = 50)
    private String yesterdayFood;

    @Column(name = "created_at", nullable = false, insertable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false, insertable = false, updatable = false)
    private LocalDateTime updatedAt;

    protected RagUserPreferenceCard() {
    }

    public RagUserPreferenceCard(Long userId, String favoriteColor, String favoriteFood, String yesterdayFood) {
        this.userId = userId;
        this.favoriteColor = favoriteColor;
        this.favoriteFood = favoriteFood;
        this.yesterdayFood = yesterdayFood;
    }

    public void update(String favoriteColor, String favoriteFood, String yesterdayFood) {
        this.favoriteColor = favoriteColor;
        this.favoriteFood = favoriteFood;
        this.yesterdayFood = yesterdayFood;
    }

    public Long getId() {
        return id;
    }

    public Long getUserId() {
        return userId;
    }

    public String getFavoriteColor() {
        return favoriteColor;
    }

    public String getFavoriteFood() {
        return favoriteFood;
    }

    public String getYesterdayFood() {
        return yesterdayFood;
    }
}