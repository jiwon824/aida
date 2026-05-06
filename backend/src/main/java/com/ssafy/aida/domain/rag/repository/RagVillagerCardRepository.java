package com.ssafy.aida.domain.rag.repository;

import com.ssafy.aida.domain.rag.entity.RagVillagerCard;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RagVillagerCardRepository extends JpaRepository<RagVillagerCard, Long> {

    List<RagVillagerCard> findByIdIn(List<Long> ids);
}
