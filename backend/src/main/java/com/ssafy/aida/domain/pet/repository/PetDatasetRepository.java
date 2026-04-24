package com.ssafy.aida.domain.pet.repository;

import com.ssafy.aida.domain.pet.entity.PetDataset;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PetDatasetRepository extends JpaRepository<PetDataset, Long> {

    Optional<PetDataset> findByCodeAndIsActiveTrue(String code);
}
