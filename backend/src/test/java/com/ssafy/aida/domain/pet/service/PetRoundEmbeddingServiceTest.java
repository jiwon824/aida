package com.ssafy.aida.domain.pet.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.BDDMockito.given;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.lenient;

import com.ssafy.aida.domain.pet.dto.PetRoundEmbeddingRequest;
import com.ssafy.aida.domain.pet.dto.PetRoundEmbeddingResponse;
import com.ssafy.aida.domain.pet.entity.PetDataset;
import com.ssafy.aida.domain.pet.entity.PetDatasetImage;
import com.ssafy.aida.domain.pet.entity.PetImageEmbedding;
import com.ssafy.aida.domain.pet.model.PetImageGroupTag;
import com.ssafy.aida.domain.pet.model.PetLabel;
import com.ssafy.aida.domain.pet.model.PetSplitType;
import com.ssafy.aida.domain.pet.model.PetTrainingRound;
import com.ssafy.aida.domain.pet.repository.PetDatasetImageRepository;
import com.ssafy.aida.domain.pet.repository.PetImageEmbeddingRepository;
import com.ssafy.aida.global.exception.BusinessException;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class PetRoundEmbeddingServiceTest {

    @Mock
    private PetSessionTokenCodec petSessionTokenCodec;
    @Mock
    private PetDatasetImageRepository petDatasetImageRepository;
    @Mock
    private PetImageEmbeddingRepository petImageEmbeddingRepository;
    @Mock
    private PetEmbeddingParser petEmbeddingParser;

    private PetRoundEmbeddingService service;

    @BeforeEach
    void setUp() {
        service = new PetRoundEmbeddingService(
                petSessionTokenCodec,
                petDatasetImageRepository,
                petImageEmbeddingRepository,
                petEmbeddingParser
        );
        lenient().when(petEmbeddingParser.parse("[0.1,0.2]")).thenReturn(List.of(0.1, 0.2));
    }

    @Test
    void round1ReturnsSamplesWithFixedAugmentOrder() {
        PetDataset dataset = dataset("train_stage1");
        PetDatasetImage display = image(dataset, 10L, "pair-1", "DISPLAY");
        PetDatasetImage source = image(dataset, 100L, "pair-1", "R1_COCOSSD");

        given(petSessionTokenCodec.decodeAndVerify("token"))
                .willReturn(new PetSessionTokenCodec.DecodedSession(
                        "sid",
                        List.of(10L),
                        List.of(),
                        List.of(),
                        "TEST_SET_1",
                        0L,
                        Long.MAX_VALUE
                ));
        given(petDatasetImageRepository.findByIdInAndIsActiveTrue(List.of(10L)))
                .willReturn(List.of(display));
        given(petDatasetImageRepository.findByPairKeyInAndDataSourceTypeInAndIsActiveTrue(
                List.of("pair-1"),
                List.of("R1_COCOSSD")
        )).willReturn(List.of(source));
        given(petImageEmbeddingRepository.findByImageIdInAndAugmentTypeInAndIsActiveTrue(
                anyCollection(),
                eq(List.of("none", "flip_lr", "rotate_p15", "rotate_m15"))
        )).willReturn(List.of(
                embedding(source, "none"),
                embedding(source, "flip_lr"),
                embedding(source, "rotate_p15"),
                embedding(source, "rotate_m15")
        ));

        PetRoundEmbeddingResponse response = service.getRoundTrainingEmbeddings(
                "token",
                "round1",
                new PetRoundEmbeddingRequest(List.of(
                        new PetRoundEmbeddingRequest.LabeledItem(10L, "CAT")
                ))
        );

        assertThat(response.round()).isEqualTo("round1");
        assertThat(response.trainSamples()).hasSize(4);
        assertThat(response.trainSamples())
                .extracting(PetRoundEmbeddingResponse.TrainSample::augmentType)
                .containsExactly("none", "flip_lr", "rotate_p15", "rotate_m15");
        assertThat(response.stats().rawImageCount()).isEqualTo(1);
        assertThat(response.stats().finalSampleCount()).isEqualTo(4);
        assertThat(response.stats().round2DuplicationApplied()).isFalse();
        assertThat(response.stats().round1ContributionCount()).isNull();
        assertThat(response.stats().round2ContributionCount()).isNull();
    }

    @Test
    void round2CombinesStage1AndStage2Contributions() {
        PetDataset dataset = dataset("train_stage2");
        PetDatasetImage stage1Display = image(dataset, 10L, "pair-1", "DISPLAY");
        PetDatasetImage stage2Display = image(dataset, 20L, "pair-2", "DISPLAY");
        PetDatasetImage stage1SourceTrain1 = image(dataset, 101L, "pair-1", "R2_TRAIN1_WEBP");
        PetDatasetImage stage2SourceTrain1 = image(dataset, 201L, "pair-2", "R2_TRAIN1_WEBP");
        PetDatasetImage stage2SourceTrain2 = image(dataset, 202L, "pair-2", "R2_TRAIN2_WEBP");

        given(petSessionTokenCodec.decodeAndVerify("token"))
                .willReturn(new PetSessionTokenCodec.DecodedSession(
                        "sid",
                        List.of(10L),
                        List.of(20L),
                        List.of(),
                        "TEST_SET_1",
                        0L,
                        Long.MAX_VALUE
                ));
        given(petDatasetImageRepository.findByIdInAndIsActiveTrue(List.of(10L, 20L)))
                .willReturn(List.of(stage1Display, stage2Display));
        given(petDatasetImageRepository.findByPairKeyInAndDataSourceTypeInAndIsActiveTrue(
                List.of("pair-1", "pair-2"),
                List.of("R2_TRAIN1_WEBP", "R2_TRAIN2_WEBP")
        )).willReturn(List.of(stage1SourceTrain1, stage2SourceTrain1, stage2SourceTrain2));
        given(petImageEmbeddingRepository.findByImageIdInAndAugmentTypeInAndIsActiveTrue(
                anyCollection(),
                eq(List.of("none", "flip_lr", "rotate_p15", "rotate_m15"))
        )).willReturn(List.of(
                embedding(stage1SourceTrain1, "none"),
                embedding(stage1SourceTrain1, "flip_lr"),
                embedding(stage1SourceTrain1, "rotate_p15"),
                embedding(stage1SourceTrain1, "rotate_m15"),
                embedding(stage2SourceTrain1, "none"),
                embedding(stage2SourceTrain1, "flip_lr"),
                embedding(stage2SourceTrain1, "rotate_p15"),
                embedding(stage2SourceTrain1, "rotate_m15"),
                embedding(stage2SourceTrain2, "none"),
                embedding(stage2SourceTrain2, "flip_lr"),
                embedding(stage2SourceTrain2, "rotate_p15"),
                embedding(stage2SourceTrain2, "rotate_m15")
        ));

        PetRoundEmbeddingResponse response = service.getRoundTrainingEmbeddings(
                "token",
                "round2",
                new PetRoundEmbeddingRequest(List.of(
                        new PetRoundEmbeddingRequest.LabeledItem(20L, "DOG")
                ))
        );

        assertThat(response.trainSamples()).hasSize(12);
        assertThat(response.stats().rawImageCount()).isEqualTo(3);
        assertThat(response.stats().finalSampleCount()).isEqualTo(12);
        assertThat(response.stats().round2DuplicationApplied()).isFalse();
        assertThat(response.stats().round1ContributionCount()).isEqualTo(4);
        assertThat(response.stats().round2ContributionCount()).isEqualTo(8);

        assertThat(response.trainSamples().subList(0, 4))
                .extracting(PetRoundEmbeddingResponse.TrainSample::displayImageId)
                .containsOnly(10L);
        assertThat(response.trainSamples().subList(4, 12))
                .extracting(PetRoundEmbeddingResponse.TrainSample::displayImageId)
                .containsOnly(20L);
    }

    @Test
    void throws422WhenDisplayImageIsOutsideSessionOrder() {
        given(petSessionTokenCodec.decodeAndVerify("token"))
                .willReturn(new PetSessionTokenCodec.DecodedSession(
                        "sid",
                        List.of(10L),
                        List.of(),
                        List.of(),
                        "TEST_SET_1",
                        0L,
                        Long.MAX_VALUE
                ));

        assertThatThrownBy(() -> service.getRoundTrainingEmbeddings(
                "token",
                "round1",
                new PetRoundEmbeddingRequest(List.of(
                        new PetRoundEmbeddingRequest.LabeledItem(99L, "CAT")
                ))
        ))
                .isInstanceOf(BusinessException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.UNPROCESSABLE_ENTITY);
    }

    private PetDataset dataset(String code) {
        return new PetDataset(
                code,
                "name",
                "desc",
                PetTrainingRound.ROUND1,
                PetSplitType.TRAIN,
                true
        );
    }

    private PetDatasetImage image(PetDataset dataset, Long id, String pairKey, String dataSourceType) {
        PetDatasetImage image = new PetDatasetImage(
                dataset,
                PetLabel.CAT,
                PetImageGroupTag.BLACK_CAT,
                "bucket",
                "key-" + id,
                "https://example.com/" + id,
                "file-" + id + ".webp",
                "image/webp",
                100L,
                "BLACK",
                null,
                pairKey,
                dataSourceType,
                true
        );
        ReflectionTestUtils.setField(image, "id", id);
        return image;
    }

    private PetImageEmbedding embedding(PetDatasetImage image, String augmentType) {
        PetImageEmbedding embedding = new PetImageEmbedding(
                image,
                "round1",
                "mobilenet_v2_224",
                augmentType,
                "mobilenet_v2",
                "tf2.16.1",
                1280,
                "[0.1,0.2]",
                true
        );
        ReflectionTestUtils.setField(embedding, "id", Math.abs((image.getId() + augmentType).hashCode()) + 1L);
        return embedding;
    }
}
