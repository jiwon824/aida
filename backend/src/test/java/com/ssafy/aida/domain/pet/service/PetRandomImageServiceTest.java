package com.ssafy.aida.domain.pet.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;

import com.ssafy.aida.domain.pet.dto.PetImageGroupResponse;
import com.ssafy.aida.domain.pet.dto.PetImageResponse;
import com.ssafy.aida.domain.pet.dto.PetRandomImagesResponse;
import com.ssafy.aida.domain.pet.entity.PetDataset;
import com.ssafy.aida.domain.pet.entity.PetDatasetImage;
import com.ssafy.aida.domain.pet.exception.InvalidPetSplitException;
import com.ssafy.aida.domain.pet.model.PetImageGroupTag;
import com.ssafy.aida.domain.pet.model.PetLabel;
import com.ssafy.aida.domain.pet.model.PetSplitType;
import com.ssafy.aida.domain.pet.model.PetTrainingRound;
import com.ssafy.aida.domain.pet.policy.PetSplitSamplingPolicy;
import com.ssafy.aida.domain.pet.repository.PetDatasetImageRepository;
import com.ssafy.aida.domain.pet.repository.PetDatasetRepository;
import com.ssafy.aida.global.exception.BusinessException;
import com.ssafy.aida.global.exception.ErrorCode;
import java.util.List;
import java.util.Optional;
import java.util.stream.LongStream;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class PetRandomImageServiceTest {
    private static final String DISPLAY_SOURCE_TYPE = "DISPLAY";

    @Mock
    private PetDatasetRepository petDatasetRepository;

    @Mock
    private PetDatasetImageRepository petDatasetImageRepository;

    @Mock
    private PetImageUrlResolver imageUrlResolver;
    @Mock
    private PetSessionTokenCodec petSessionTokenCodec;

    private PetRandomImageService petRandomImageService;

    @BeforeEach
    void setUp() {
        petRandomImageService = new PetRandomImageService(
                petDatasetRepository,
                petDatasetImageRepository,
                new PetSplitSamplingPolicy(),
                imageUrlResolver,
                petSessionTokenCodec
        );
    }

    @Test
    void getRandomImagesReturnsPolicyGroupsWithSignedUrls() {
        PetDataset dataset = trainStage1Dataset();
        List<PetDatasetImage> blackCats = images(dataset, PetImageGroupTag.BLACK_CAT, 1L, 10);
        List<PetDatasetImage> whiteDogs = images(dataset, PetImageGroupTag.WHITE_DOG, 11L, 10);
        given(petDatasetRepository.findByCodeAndIsActiveTrue("train_stage1"))
                .willReturn(Optional.of(dataset));
        given(petDatasetImageRepository.findByDatasetAndGroupTagAndDataSourceTypeAndIsActiveTrue(dataset, PetImageGroupTag.BLACK_CAT, DISPLAY_SOURCE_TYPE))
                .willReturn(blackCats);
        given(petDatasetImageRepository.findByDatasetAndGroupTagAndDataSourceTypeAndIsActiveTrue(dataset, PetImageGroupTag.WHITE_DOG, DISPLAY_SOURCE_TYPE))
                .willReturn(whiteDogs);
        given(imageUrlResolver.resolve(any(PetDatasetImage.class)))
                .willAnswer(invocation -> {
                    PetDatasetImage image = invocation.getArgument(0);
                    return "https://signed.example.com/" + image.getId();
                });

        PetRandomImagesResponse response = petRandomImageService.getRandomImages("train_stage1");

        assertThat(response.split()).isEqualTo("train_stage1");
        assertThat(response.groups()).hasSize(2);
        assertGroup(response.groups().get(0), "BLACK_CAT", "CAT", 10, blackCats);
        assertGroup(response.groups().get(1), "WHITE_DOG", "DOG", 10, whiteDogs);
        assertThat(response.groups().stream()
                .flatMap(group -> group.images().stream())
                .map(PetImageResponse::id))
                .doesNotHaveDuplicates()
                .hasSize(20);
        assertThat(response.groups().stream()
                .flatMap(group -> group.images().stream())
                .map(PetImageResponse::imageUrl))
                .allMatch(url -> url.startsWith("https://signed.example.com/"));
        assertThat(response.groups().stream()
                .flatMap(group -> group.images().stream())
                .map(PetImageResponse::split))
                .allMatch("train_stage1"::equals);
        verify(petDatasetRepository).findByCodeAndIsActiveTrue("train_stage1");
        verify(petDatasetImageRepository).findByDatasetAndGroupTagAndDataSourceTypeAndIsActiveTrue(dataset, PetImageGroupTag.BLACK_CAT, DISPLAY_SOURCE_TYPE);
        verify(petDatasetImageRepository).findByDatasetAndGroupTagAndDataSourceTypeAndIsActiveTrue(dataset, PetImageGroupTag.WHITE_DOG, DISPLAY_SOURCE_TYPE);
    }

    @Test
    void getRandomImages_testSplit_appliesPolicyOrderAndRequestedCounts() {
        PetDataset dataset = testDataset();
        List<PetDatasetImage> blackCats = images(dataset, PetImageGroupTag.BLACK_CAT, 1L, 3);
        List<PetDatasetImage> whiteDogs = images(dataset, PetImageGroupTag.WHITE_DOG, 11L, 3);
        List<PetDatasetImage> blackDogs = images(dataset, PetImageGroupTag.BLACK_DOG, 21L, 3);
        List<PetDatasetImage> whiteCats = images(dataset, PetImageGroupTag.WHITE_CAT, 31L, 3);
        List<PetDatasetImage> otherCats = images(dataset, PetImageGroupTag.OTHER_CAT, 41L, 4);
        List<PetDatasetImage> otherDogs = images(dataset, PetImageGroupTag.OTHER_DOG, 51L, 4);
        given(petDatasetRepository.findByCodeAndIsActiveTrue("test"))
                .willReturn(Optional.of(dataset));
        givenGroupCandidates(dataset, PetImageGroupTag.BLACK_CAT, blackCats);
        givenGroupCandidates(dataset, PetImageGroupTag.WHITE_DOG, whiteDogs);
        givenGroupCandidates(dataset, PetImageGroupTag.BLACK_DOG, blackDogs);
        givenGroupCandidates(dataset, PetImageGroupTag.WHITE_CAT, whiteCats);
        givenGroupCandidates(dataset, PetImageGroupTag.OTHER_CAT, otherCats);
        givenGroupCandidates(dataset, PetImageGroupTag.OTHER_DOG, otherDogs);
        given(imageUrlResolver.resolve(any(PetDatasetImage.class)))
                .willAnswer(invocation -> {
                    PetDatasetImage image = invocation.getArgument(0);
                    return "https://signed.example.com/" + image.getId();
                });

        PetRandomImagesResponse response = petRandomImageService.getRandomImages("test");

        assertThat(response.split()).isEqualTo("test");
        assertThat(response.groups()).hasSize(6);
        assertGroup(response.groups().get(0), "BLACK_CAT", "CAT", 3, blackCats);
        assertGroup(response.groups().get(1), "WHITE_DOG", "DOG", 3, whiteDogs);
        assertGroup(response.groups().get(2), "BLACK_DOG", "DOG", 3, blackDogs);
        assertGroup(response.groups().get(3), "WHITE_CAT", "CAT", 3, whiteCats);
        assertGroup(response.groups().get(4), "OTHER_CAT", "CAT", 4, otherCats);
        assertGroup(response.groups().get(5), "OTHER_DOG", "DOG", 4, otherDogs);
    }

    @Test
    void getRandomImages_trainStage2_appliesPolicyOrderAndRequestedCounts() {
        PetDataset dataset = trainStage2Dataset();
        List<PetDatasetImage> whiteCats = images(dataset, PetImageGroupTag.WHITE_CAT, 1L, 5);
        List<PetDatasetImage> otherCats = images(dataset, PetImageGroupTag.OTHER_CAT, 11L, 5);
        List<PetDatasetImage> blackDogs = images(dataset, PetImageGroupTag.BLACK_DOG, 21L, 5);
        List<PetDatasetImage> otherDogs = images(dataset, PetImageGroupTag.OTHER_DOG, 31L, 5);
        given(petDatasetRepository.findByCodeAndIsActiveTrue("train_stage2"))
                .willReturn(Optional.of(dataset));
        givenGroupCandidates(dataset, PetImageGroupTag.WHITE_CAT, whiteCats);
        givenGroupCandidates(dataset, PetImageGroupTag.OTHER_CAT, otherCats);
        givenGroupCandidates(dataset, PetImageGroupTag.BLACK_DOG, blackDogs);
        givenGroupCandidates(dataset, PetImageGroupTag.OTHER_DOG, otherDogs);
        given(imageUrlResolver.resolve(any(PetDatasetImage.class)))
                .willAnswer(invocation -> {
                    PetDatasetImage image = invocation.getArgument(0);
                    return "https://signed.example.com/" + image.getId();
                });

        PetRandomImagesResponse response = petRandomImageService.getRandomImages("train_stage2");

        assertThat(response.split()).isEqualTo("train_stage2");
        assertThat(response.groups()).hasSize(4);
        assertGroup(response.groups().get(0), "WHITE_CAT", "CAT", 5, whiteCats);
        assertGroup(response.groups().get(1), "OTHER_CAT", "CAT", 5, otherCats);
        assertGroup(response.groups().get(2), "BLACK_DOG", "DOG", 5, blackDogs);
        assertGroup(response.groups().get(3), "OTHER_DOG", "DOG", 5, otherDogs);
    }

    @Test
    void getRandomImagesThrowsExceptionForUnsupportedSplit() {
        assertThatThrownBy(() -> petRandomImageService.getRandomImages("round1"))
                .isInstanceOf(InvalidPetSplitException.class);

        verifyNoInteractions(petDatasetRepository, petDatasetImageRepository, imageUrlResolver);
    }

    @Test
    void getRandomImagesThrowsResourceNotFoundWhenDatasetDoesNotExist() {
        given(petDatasetRepository.findByCodeAndIsActiveTrue("train_stage1"))
                .willReturn(Optional.empty());

        assertThatThrownBy(() -> petRandomImageService.getRandomImages("train_stage1"))
                .isInstanceOf(BusinessException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.NOT_FOUND);
        verifyNoInteractions(petDatasetImageRepository, imageUrlResolver);
    }

    @Test
    void getRandomImagesThrowsExceptionWhenGroupCandidatesAreNotEnough() {
        PetDataset dataset = trainStage1Dataset();
        given(petDatasetRepository.findByCodeAndIsActiveTrue("train_stage1"))
                .willReturn(Optional.of(dataset));
        given(petDatasetImageRepository.findByDatasetAndGroupTagAndDataSourceTypeAndIsActiveTrue(dataset, PetImageGroupTag.BLACK_CAT, DISPLAY_SOURCE_TYPE))
                .willReturn(images(dataset, PetImageGroupTag.BLACK_CAT, 1L, 9));

        assertThatThrownBy(() -> petRandomImageService.getRandomImages("train_stage1"))
                .isInstanceOf(BusinessException.class)
                .hasMessage(ErrorCode.PET_IMAGE_SAMPLE_NOT_ENOUGH.getMessage())
                .extracting("status")
                .isEqualTo(HttpStatus.UNPROCESSABLE_ENTITY);
        verifyNoInteractions(imageUrlResolver);
    }

    @Test
    void getRandomImagesThrowsExceptionWhenDuplicateDefenseMakesGroupCandidatesNotEnough() {
        PetDataset dataset = trainStage1Dataset();
        given(petDatasetRepository.findByCodeAndIsActiveTrue("train_stage1"))
                .willReturn(Optional.of(dataset));
        given(petDatasetImageRepository.findByDatasetAndGroupTagAndDataSourceTypeAndIsActiveTrue(dataset, PetImageGroupTag.BLACK_CAT, DISPLAY_SOURCE_TYPE))
                .willReturn(images(dataset, PetImageGroupTag.BLACK_CAT, 1L, 10));
        given(petDatasetImageRepository.findByDatasetAndGroupTagAndDataSourceTypeAndIsActiveTrue(dataset, PetImageGroupTag.WHITE_DOG, DISPLAY_SOURCE_TYPE))
                .willReturn(List.of(
                        image(dataset, PetImageGroupTag.WHITE_DOG, 1L),
                        image(dataset, PetImageGroupTag.WHITE_DOG, 11L),
                        image(dataset, PetImageGroupTag.WHITE_DOG, 12L),
                        image(dataset, PetImageGroupTag.WHITE_DOG, 13L),
                        image(dataset, PetImageGroupTag.WHITE_DOG, 14L),
                        image(dataset, PetImageGroupTag.WHITE_DOG, 15L),
                        image(dataset, PetImageGroupTag.WHITE_DOG, 16L),
                        image(dataset, PetImageGroupTag.WHITE_DOG, 17L),
                        image(dataset, PetImageGroupTag.WHITE_DOG, 18L),
                        image(dataset, PetImageGroupTag.WHITE_DOG, 19L)
                ));
        given(imageUrlResolver.resolve(any(PetDatasetImage.class)))
                .willReturn("https://signed.example.com/image.jpg");

        assertThatThrownBy(() -> petRandomImageService.getRandomImages("train_stage1"))
                .isInstanceOf(BusinessException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.UNPROCESSABLE_ENTITY);
    }

    @Test
    void getRandomImagesThrowsExceptionWhenResolverReturnsNull() {
        PetDataset dataset = trainStage1Dataset();
        givenEnoughFirstGroupCandidates(dataset);
        given(imageUrlResolver.resolve(any(PetDatasetImage.class))).willReturn(null);

        assertThatThrownBy(() -> petRandomImageService.getRandomImages("train_stage1"))
                .isInstanceOf(BusinessException.class)
                .hasMessage("서버 오류가 발생했습니다.")
                .extracting("status")
                .isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
    }

    @Test
    void getRandomImagesPropagatesResolverException() {
        PetDataset dataset = trainStage1Dataset();
        IllegalStateException failure = new IllegalStateException("resolver failed");
        givenEnoughFirstGroupCandidates(dataset);
        given(imageUrlResolver.resolve(any(PetDatasetImage.class))).willThrow(failure);

        assertThatThrownBy(() -> petRandomImageService.getRandomImages("train_stage1"))
                .isInstanceOf(BusinessException.class)
                .hasMessage("서버 오류가 발생했습니다.")
                .extracting("status")
                .isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
    }

    private void givenEnoughTrainStage1Candidates(PetDataset dataset) {
        given(petDatasetRepository.findByCodeAndIsActiveTrue("train_stage1"))
                .willReturn(Optional.of(dataset));
        given(petDatasetImageRepository.findByDatasetAndGroupTagAndDataSourceTypeAndIsActiveTrue(dataset, PetImageGroupTag.BLACK_CAT, DISPLAY_SOURCE_TYPE))
                .willReturn(images(dataset, PetImageGroupTag.BLACK_CAT, 1L, 10));
        given(petDatasetImageRepository.findByDatasetAndGroupTagAndDataSourceTypeAndIsActiveTrue(dataset, PetImageGroupTag.WHITE_DOG, DISPLAY_SOURCE_TYPE))
                .willReturn(images(dataset, PetImageGroupTag.WHITE_DOG, 11L, 10));
    }

    private void givenEnoughFirstGroupCandidates(PetDataset dataset) {
        given(petDatasetRepository.findByCodeAndIsActiveTrue("train_stage1"))
                .willReturn(Optional.of(dataset));
        given(petDatasetImageRepository.findByDatasetAndGroupTagAndDataSourceTypeAndIsActiveTrue(dataset, PetImageGroupTag.BLACK_CAT, DISPLAY_SOURCE_TYPE))
                .willReturn(images(dataset, PetImageGroupTag.BLACK_CAT, 1L, 10));
    }

    private void givenGroupCandidates(
            PetDataset dataset,
            PetImageGroupTag groupTag,
            List<PetDatasetImage> candidates
    ) {
        given(petDatasetImageRepository.findByDatasetAndGroupTagAndDataSourceTypeAndIsActiveTrue(dataset, groupTag, DISPLAY_SOURCE_TYPE))
                .willReturn(candidates);
    }

    private void assertGroup(
            PetImageGroupResponse group,
            String expectedGroupTag,
            String expectedLabel,
            int expectedRequestedCount,
            List<PetDatasetImage> candidates
    ) {
        assertThat(group.groupTag()).isEqualTo(expectedGroupTag);
        assertThat(group.label()).isEqualTo(expectedLabel);
        assertThat(group.requestedCount()).isEqualTo(expectedRequestedCount);
        assertThat(group.images()).hasSize(expectedRequestedCount);
        assertThat(group.images())
                .extracting(PetImageResponse::id)
                .containsExactlyInAnyOrderElementsOf(candidates.stream()
                        .map(PetDatasetImage::getId)
                        .toList());
        assertThat(group.images())
                .extracting(PetImageResponse::contentType)
                .allMatch("image/jpeg"::equals);
    }

    private PetDataset trainStage1Dataset() {
        return dataset(
                "train_stage1",
                "Stage 1 train",
                "Biased train split",
                PetTrainingRound.ROUND1,
                PetSplitType.TRAIN
        );
    }

    private PetDataset testDataset() {
        return dataset(
                "test",
                "Common test",
                "Common evaluation split",
                PetTrainingRound.COMMON,
                PetSplitType.TEST
        );
    }

    private PetDataset trainStage2Dataset() {
        return dataset(
                "train_stage2",
                "Stage 2 train",
                "Additional train split",
                PetTrainingRound.ROUND2,
                PetSplitType.TRAIN
        );
    }

    private PetDataset dataset(
            String code,
            String name,
            String description,
            PetTrainingRound trainingRound,
            PetSplitType splitType
    ) {
        return new PetDataset(
                code,
                name,
                description,
                trainingRound,
                splitType,
                true
        );
    }

    private List<PetDatasetImage> images(
            PetDataset dataset,
            PetImageGroupTag groupTag,
            long startId,
            int count
    ) {
        return LongStream.range(startId, startId + count)
                .mapToObj(id -> image(dataset, groupTag, id))
                .toList();
    }

    private PetDatasetImage image(PetDataset dataset, PetImageGroupTag groupTag, Long id) {
        PetDatasetImage image = new PetDatasetImage(
                dataset,
                labelOf(groupTag),
                groupTag,
                "aida-pet-bucket",
                "pet/" + dataset.getCode() + "/" + groupTag.name().toLowerCase() + "/" + id + ".jpg",
                null,
                id + ".jpg",
                "image/jpeg",
                1024L,
                null,
                null,
                true
        );
        ReflectionTestUtils.setField(image, "id", id);
        return image;
    }

    private PetLabel labelOf(PetImageGroupTag groupTag) {
        return switch (groupTag) {
            case BLACK_CAT, WHITE_CAT, OTHER_CAT -> PetLabel.CAT;
            case BLACK_DOG, WHITE_DOG, OTHER_DOG -> PetLabel.DOG;
        };
    }
}
