package com.ssafy.aida.domain.pet.repository;

import static org.assertj.core.api.Assertions.assertThat;

import com.ssafy.aida.domain.pet.entity.PetDataset;
import com.ssafy.aida.domain.pet.model.PetSplitType;
import com.ssafy.aida.domain.pet.model.PetTrainingRound;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

@DataJpaTest
class PetDatasetRepositoryTest {

    @Autowired
    private PetDatasetRepository petDatasetRepository;

    @Test
    void findByCodeAndIsActiveTrueReturnsActiveDataset() {
        assertThat(petDatasetRepository.findByCodeAndIsActiveTrue("train_stage1"))
                .isPresent()
                .get()
                .extracting(PetDataset::getCode)
                .isEqualTo("train_stage1");
    }

    @Test
    void findByCodeAndIsActiveTrueDoesNotReturnInactiveDataset() {
        PetDataset inactiveDataset = new PetDataset(
                "inactive_test_dataset",
                "Inactive test dataset",
                "Inactive dataset for repository test",
                PetTrainingRound.COMMON,
                PetSplitType.TEST,
                false
        );
        petDatasetRepository.saveAndFlush(inactiveDataset);

        assertThat(petDatasetRepository.findByCodeAndIsActiveTrue("inactive_test_dataset"))
                .isEmpty();
    }
}
