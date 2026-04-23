package com.ssafy.aida.domain.pet.repository;

import static org.assertj.core.api.Assertions.assertThat;

import com.ssafy.aida.domain.pet.entity.PetDataset;
import com.ssafy.aida.domain.pet.entity.PetDatasetImage;
import com.ssafy.aida.domain.pet.model.PetImageGroupTag;
import com.ssafy.aida.domain.pet.model.PetLabel;
import com.ssafy.aida.domain.pet.model.PetSplitType;
import com.ssafy.aida.domain.pet.model.PetTrainingRound;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

@DataJpaTest
class PetDatasetImageRepositoryTest {

    @Autowired
    private PetDatasetRepository petDatasetRepository;

    @Autowired
    private PetDatasetImageRepository petDatasetImageRepository;

    @Test
    void findByDatasetAndGroupTagAndIsActiveTrueReturnsOnlyMatchingActiveImages() {
        PetDataset trainStage1 = saveDataset("train_stage1", PetTrainingRound.ROUND1, PetSplitType.TRAIN);
        PetDataset trainStage2 = saveDataset("train_stage2", PetTrainingRound.ROUND2, PetSplitType.TRAIN);

        PetDatasetImage activeBlackCat = saveImage(
                trainStage1,
                PetLabel.CAT,
                PetImageGroupTag.BLACK_CAT,
                "pet/train_stage1/black_cat/black_cat_001.jpg",
                true
        );
        saveImage(
                trainStage1,
                PetLabel.CAT,
                PetImageGroupTag.BLACK_CAT,
                "pet/train_stage1/black_cat/black_cat_002.jpg",
                false
        );
        saveImage(
                trainStage1,
                PetLabel.DOG,
                PetImageGroupTag.WHITE_DOG,
                "pet/train_stage1/white_dog/white_dog_001.jpg",
                true
        );
        saveImage(
                trainStage2,
                PetLabel.CAT,
                PetImageGroupTag.BLACK_CAT,
                "pet/train_stage2/black_cat/black_cat_001.jpg",
                true
        );

        List<PetDatasetImage> images = petDatasetImageRepository.findByDatasetAndGroupTagAndIsActiveTrue(
                trainStage1,
                PetImageGroupTag.BLACK_CAT
        );

        assertThat(images)
                .containsExactly(activeBlackCat);
    }

    @Test
    void findByDatasetAndLabelAndIsActiveTrueReturnsOnlyMatchingActiveImages() {
        PetDataset test = saveDataset("test", PetTrainingRound.COMMON, PetSplitType.TEST);

        PetDatasetImage whiteCat = saveImage(
                test,
                PetLabel.CAT,
                PetImageGroupTag.WHITE_CAT,
                "pet/test/white_cat/white_cat_001.jpg",
                true
        );
        saveImage(
                test,
                PetLabel.DOG,
                PetImageGroupTag.BLACK_DOG,
                "pet/test/black_dog/black_dog_001.jpg",
                true
        );
        saveImage(
                test,
                PetLabel.CAT,
                PetImageGroupTag.OTHER_CAT,
                "pet/test/other_cat/other_cat_001.jpg",
                false
        );

        List<PetDatasetImage> images = petDatasetImageRepository.findByDatasetAndLabelAndIsActiveTrue(
                test,
                PetLabel.CAT
        );

        assertThat(images)
                .containsExactly(whiteCat);
    }

    @Test
    void s3FieldsAndNullableMetadataArePersisted() {
        PetDataset test = saveDataset("test", PetTrainingRound.COMMON, PetSplitType.TEST);
        PetDatasetImage image = new PetDatasetImage(
                test,
                PetLabel.DOG,
                PetImageGroupTag.OTHER_DOG,
                "aida-pet-bucket",
                "pet/test/other_dog/other_dog_001.jpg",
                null,
                "other_dog_001.jpg",
                "image/jpeg",
                1024L,
                null,
                null,
                true
        );
        petDatasetImageRepository.saveAndFlush(image);

        PetDatasetImage found = petDatasetImageRepository.findById(image.getId()).orElseThrow();

        assertThat(found.getS3Bucket()).isEqualTo("aida-pet-bucket");
        assertThat(found.getS3Key()).isEqualTo("pet/test/other_dog/other_dog_001.jpg");
        assertThat(found.getImageUrl()).isNull();
        assertThat(found.getColorTag()).isNull();
        assertThat(found.getBackgroundTag()).isNull();
    }

    private PetDataset saveDataset(String code, PetTrainingRound trainingRound, PetSplitType splitType) {
        return petDatasetRepository.saveAndFlush(new PetDataset(
                code,
                code + " dataset",
                code + " description",
                trainingRound,
                splitType,
                true
        ));
    }

    private PetDatasetImage saveImage(
            PetDataset dataset,
            PetLabel label,
            PetImageGroupTag groupTag,
            String s3Key,
            boolean isActive
    ) {
        return petDatasetImageRepository.saveAndFlush(new PetDatasetImage(
                dataset,
                label,
                groupTag,
                "aida-pet-bucket",
                s3Key,
                null,
                s3Key.substring(s3Key.lastIndexOf('/') + 1),
                "image/jpeg",
                1024L,
                "BLACK",
                "INDOOR",
                isActive
        ));
    }
}
