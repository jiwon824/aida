package com.ssafy.aida.domain.pet.repository;

import com.ssafy.aida.domain.pet.entity.PetDataset;
import com.ssafy.aida.domain.pet.entity.PetDatasetImage;
import com.ssafy.aida.domain.pet.model.PetImageGroupTag;
import com.ssafy.aida.domain.pet.model.PetLabel;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PetDatasetImageRepository extends JpaRepository<PetDatasetImage, Long> {

    List<PetDatasetImage> findByDatasetAndGroupTagAndDataSourceTypeAndIsActiveTrue(
            PetDataset dataset,
            PetImageGroupTag groupTag,
            String dataSourceType
    );

    List<PetDatasetImage> findByDatasetAndLabelAndIsActiveTrue(
            PetDataset dataset,
            PetLabel label
    );

    List<PetDatasetImage> findByIdInAndIsActiveTrue(Collection<Long> ids);

    List<PetDatasetImage> findByPairKeyInAndDataSourceTypeInAndIsActiveTrue(
            Collection<String> pairKeys,
            Collection<String> dataSourceTypes
    );
}
