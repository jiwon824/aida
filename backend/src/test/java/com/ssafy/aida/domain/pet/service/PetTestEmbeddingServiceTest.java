package com.ssafy.aida.domain.pet.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.BDDMockito.given;

import com.ssafy.aida.domain.pet.dto.PetTestEmbeddingRequest;
import com.ssafy.aida.domain.pet.dto.PetTestEmbeddingResponse;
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
class PetTestEmbeddingServiceTest {

    @Mock
    private PetSessionTokenCodec petSessionTokenCodec;
    @Mock
    private PetDatasetImageRepository petDatasetImageRepository;
    @Mock
    private PetImageEmbeddingRepository petImageEmbeddingRepository;
    @Mock
    private PetEmbeddingParser petEmbeddingParser;

    private PetTestEmbeddingService service;

    @BeforeEach
    void setUp() {
        service = new PetTestEmbeddingService(
                petSessionTokenCodec,
                petDatasetImageRepository,
                petImageEmbeddingRepository,
                petEmbeddingParser
        );
    }

    @Test
    void returnsSamplesInSessionTestOrder() {
        PetDataset dataset = dataset("test");
        PetDatasetImage display1 = image(dataset, 11L, PetImageGroupTag.BLACK_CAT, PetLabel.CAT, "pair-11", "DISPLAY");
        PetDatasetImage display2 = image(dataset, 22L, PetImageGroupTag.WHITE_DOG, PetLabel.DOG, "pair-22", "DISPLAY");
        PetDatasetImage testWebp1 = image(dataset, 111L, PetImageGroupTag.BLACK_CAT, PetLabel.CAT, "pair-11", "TEST_WEBP");
        PetDatasetImage testWebp2 = image(dataset, 222L, PetImageGroupTag.WHITE_DOG, PetLabel.DOG, "pair-22", "TEST_WEBP");
        PetImageEmbedding emb1 = embedding(testWebp1);
        PetImageEmbedding emb2 = embedding(testWebp2);

        given(petSessionTokenCodec.decodeAndVerify("token"))
                .willReturn(new PetSessionTokenCodec.DecodedSession(
                        "sid",
                        List.of(),
                        List.of(),
                        List.of(22L, 11L),
                        "TEST_SET_1",
                        0L,
                        Long.MAX_VALUE
                ));
        given(petDatasetImageRepository.findByIdInAndIsActiveTrue(List.of(22L, 11L)))
                .willReturn(List.of(display1, display2));
        given(petDatasetImageRepository.findByPairKeyInAndDataSourceTypeInAndIsActiveTrue(
                List.of("pair-22", "pair-11"),
                List.of("TEST_WEBP")
        )).willReturn(List.of(testWebp1, testWebp2));
        given(petImageEmbeddingRepository.findByImageIdInAndAugmentTypeInAndIsActiveTrue(
                List.of(222L, 111L),
                List.of("none")
        )).willReturn(List.of(emb1, emb2));
        given(petEmbeddingParser.parse("[0.1,0.2]")).willReturn(List.of(0.1, 0.2));

        PetTestEmbeddingResponse response = service.getTestEmbeddings(
                "token",
                "round1_test",
                new PetTestEmbeddingRequest("TEST_SET_1")
        );

        assertThat(response.testSetId()).isEqualTo("TEST_SET_1");
        assertThat(response.totalCount()).isEqualTo(2);
        assertThat(response.samples()).extracting(PetTestEmbeddingResponse.TestSample::imageId)
                .containsExactly(222L, 111L);
        assertThat(response.samples().get(0).label()).isEqualTo("DOG");
        assertThat(response.samples().get(1).label()).isEqualTo("CAT");
    }

    @Test
    void throws422WhenFixedTestSetIdMismatch() {
        given(petSessionTokenCodec.decodeAndVerify("token"))
                .willReturn(new PetSessionTokenCodec.DecodedSession(
                        "sid",
                        List.of(),
                        List.of(),
                        List.of(1L),
                        "TEST_SET_REAL",
                        0L,
                        Long.MAX_VALUE
                ));

        assertThatThrownBy(() -> service.getTestEmbeddings(
                "token",
                "round1_test",
                new PetTestEmbeddingRequest("TEST_SET_OTHER")
        ))
                .isInstanceOf(BusinessException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.UNPROCESSABLE_ENTITY);
    }

    @Test
    void throws400ForUnsupportedRound() {
        assertThatThrownBy(() -> service.getTestEmbeddings(
                "token",
                "round3_test",
                new PetTestEmbeddingRequest("TEST_SET_1")
        ))
                .isInstanceOf(BusinessException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.BAD_REQUEST);
    }

    private PetDataset dataset(String code) {
        return new PetDataset(
                code,
                "name",
                "desc",
                PetTrainingRound.COMMON,
                PetSplitType.TEST,
                true
        );
    }

    private PetDatasetImage image(
            PetDataset dataset,
            Long id,
            PetImageGroupTag groupTag,
            PetLabel label,
            String pairKey,
            String dataSourceType
    ) {
        PetDatasetImage image = new PetDatasetImage(
                dataset,
                label,
                groupTag,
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

    private PetImageEmbedding embedding(PetDatasetImage image) {
        PetImageEmbedding embedding = new PetImageEmbedding(
                image,
                "round1",
                "mobilenet_v2_224",
                "none",
                "mobilenet_v2",
                "tf2.16.1",
                1280,
                "[0.1,0.2]",
                true
        );
        ReflectionTestUtils.setField(embedding, "id", image.getId() + 1000L);
        return embedding;
    }
}
