package com.ssafy.aida.domain.pet.repository;

import com.ssafy.aida.domain.pet.entity.PetDatasetImage;
import com.ssafy.aida.domain.pet.entity.PetImageEmbedding;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PetImageEmbeddingRepository extends JpaRepository<PetImageEmbedding, Long> {

    Optional<PetImageEmbedding> findByImageAndRoundAndPreprocessProfileAndAugmentTypeAndModelVersionAndIsActiveTrue(
            PetDatasetImage image,
            String round,
            String preprocessProfile,
            String augmentType,
            String modelVersion
    );

    List<PetImageEmbedding> findByImageInAndRoundAndPreprocessProfileAndAugmentTypeAndModelVersionAndIsActiveTrue(
            Collection<PetDatasetImage> images,
            String round,
            String preprocessProfile,
            String augmentType,
            String modelVersion
    );

    List<PetImageEmbedding> findByImageIdInAndAugmentTypeInAndIsActiveTrue(
            Collection<Long> imageIds,
            Collection<String> augmentTypes
    );
}
