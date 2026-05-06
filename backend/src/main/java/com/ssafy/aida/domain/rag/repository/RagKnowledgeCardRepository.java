package com.ssafy.aida.domain.rag.repository;

import com.ssafy.aida.domain.rag.entity.RagKnowledgeCard;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RagKnowledgeCardRepository extends JpaRepository<RagKnowledgeCard, Long> {

    List<RagKnowledgeCard> findByCodeIn(List<String> codes);

    Optional<RagKnowledgeCard> findByScenarioCodeAndSourceTypeAndUserId(
            String scenarioCode,
            String sourceType,
            Long userId
    );
}
