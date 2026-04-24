package com.ssafy.aida.domain.mnist.repository;

import com.ssafy.aida.domain.mnist.entity.MnistPersonalWeights;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MnistPersonalWeightsRepository extends JpaRepository<MnistPersonalWeights, Long> {

    Optional<MnistPersonalWeights> findByUserId(Long userId);

    long countByUserId(Long userId);
}
