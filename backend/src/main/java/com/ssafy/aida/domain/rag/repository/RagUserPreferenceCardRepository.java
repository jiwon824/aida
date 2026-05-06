package com.ssafy.aida.domain.rag.repository;

import com.ssafy.aida.domain.rag.entity.RagUserPreferenceCard;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RagUserPreferenceCardRepository
        extends JpaRepository<RagUserPreferenceCard, Long> {

    Optional<RagUserPreferenceCard> findByUserId(Long userId);
}