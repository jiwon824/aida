package com.ssafy.aida.domain.mnist.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.willThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import com.ssafy.aida.domain.mnist.dto.DeleteMnistTrainingStateResponse;
import com.ssafy.aida.domain.mnist.dto.GetMnistTrainingStateResponse;
import com.ssafy.aida.domain.mnist.entity.MnistPersonalWeights;
import com.ssafy.aida.domain.mnist.entity.MnistUserImage;
import com.ssafy.aida.domain.mnist.repository.MnistPersonalWeightsRepository;
import com.ssafy.aida.domain.mnist.repository.MnistUserImageRepository;
import com.ssafy.aida.global.exception.BusinessException;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class MnistTrainingStateServiceTest {

    @Mock
    private MnistPersonalWeightsRepository mnistPersonalWeightsRepository;

    @Mock
    private MnistUserImageRepository mnistUserImageRepository;

    @Mock
    private MnistImageStorage mnistImageStorage;

    @Mock
    private MnistTrainingStateDbService mnistTrainingStateDbService;

    @Test
    void getTrainingStateReturnsTrainedWhenPersonalWeightsExist() {
        MnistTrainingStateService mnistTrainingStateService = createService();
        MnistPersonalWeights weights = new MnistPersonalWeights(
                2L,
                "{\"dense_2\":{}}",
                BigDecimal.valueOf(0.91)
        );
        ReflectionTestUtils.setField(weights, "updatedAt", LocalDateTime.of(2026, 4, 26, 13, 20, 0));

        given(mnistUserImageRepository.countByUserIdAndIsDeletedFalse(2L)).willReturn(12L);
        given(mnistPersonalWeightsRepository.findByUserId(2L)).willReturn(Optional.of(weights));

        GetMnistTrainingStateResponse response = mnistTrainingStateService.getTrainingState(2L);

        assertThat(response.trained()).isTrue();
        assertThat(response.imageCount()).isEqualTo(12L);
        assertThat(response.bestAccuracy()).isEqualByComparingTo(BigDecimal.valueOf(0.91));
        assertThat(response.lastTrainedAt()).isEqualTo(LocalDateTime.of(2026, 4, 26, 13, 20, 0));
    }

    @Test
    void getTrainingStateReturnsUntrainedWhenPersonalWeightsDoNotExist() {
        MnistTrainingStateService mnistTrainingStateService = createService();

        given(mnistUserImageRepository.countByUserIdAndIsDeletedFalse(2L)).willReturn(0L);
        given(mnistPersonalWeightsRepository.findByUserId(2L)).willReturn(Optional.empty());

        GetMnistTrainingStateResponse response = mnistTrainingStateService.getTrainingState(2L);

        assertThat(response.trained()).isFalse();
        assertThat(response.imageCount()).isZero();
        assertThat(response.bestAccuracy()).isNull();
        assertThat(response.lastTrainedAt()).isNull();
    }

    @Test
    void getTrainingStateReturnsUntrainedWhenImagesExistButPersonalWeightsDoNotExist() {
        MnistTrainingStateService mnistTrainingStateService = createService();

        given(mnistUserImageRepository.countByUserIdAndIsDeletedFalse(2L)).willReturn(3L);
        given(mnistPersonalWeightsRepository.findByUserId(2L)).willReturn(Optional.empty());

        GetMnistTrainingStateResponse response = mnistTrainingStateService.getTrainingState(2L);

        assertThat(response.trained()).isFalse();
        assertThat(response.imageCount()).isEqualTo(3L);
        assertThat(response.bestAccuracy()).isNull();
        assertThat(response.lastTrainedAt()).isNull();
    }

    @Test
    void resetTrainingStateDeletesS3ObjectsThenResetsDb() {
        MnistTrainingStateService mnistTrainingStateService = createService();
        MnistPersonalWeights weights = new MnistPersonalWeights(2L, "{\"dense_2\":{}}", BigDecimal.valueOf(0.91));
        MnistUserImage image = new MnistUserImage(2L, 7, "mnist/2/image-1.png", 12345L, "image/png", 280, 280);

        given(mnistPersonalWeightsRepository.findByUserId(2L)).willReturn(Optional.of(weights));
        given(mnistUserImageRepository.findAllByUserIdAndIsDeletedFalse(2L)).willReturn(List.of(image));
        given(mnistTrainingStateDbService.resetDb(Optional.of(weights), List.of(image)))
                .willReturn(new DeleteMnistTrainingStateResponse(1L, true));

        DeleteMnistTrainingStateResponse response = mnistTrainingStateService.resetTrainingState(2L);

        assertThat(response.deletedImageCount()).isEqualTo(1L);
        assertThat(response.deletedWeight()).isTrue();
        verify(mnistImageStorage).delete("mnist/2/image-1.png");
        verify(mnistTrainingStateDbService).resetDb(Optional.of(weights), List.of(image));
    }

    @Test
    void resetTrainingStateSkipsBlankS3KeyButStillSoftDeletesImageInDb() {
        MnistTrainingStateService mnistTrainingStateService = createService();
        MnistUserImage blankKeyImage = new MnistUserImage(2L, 7, "   ", 12345L, "image/png", 280, 280);
        MnistUserImage validKeyImage = new MnistUserImage(2L, 8, "mnist/2/image-2.png", 12345L, "image/png", 280, 280);
        List<MnistUserImage> activeImages = List.of(blankKeyImage, validKeyImage);

        given(mnistPersonalWeightsRepository.findByUserId(2L)).willReturn(Optional.empty());
        given(mnistUserImageRepository.findAllByUserIdAndIsDeletedFalse(2L)).willReturn(activeImages);
        given(mnistTrainingStateDbService.resetDb(Optional.empty(), activeImages))
                .willReturn(new DeleteMnistTrainingStateResponse(2L, false));

        DeleteMnistTrainingStateResponse response = mnistTrainingStateService.resetTrainingState(2L);

        assertThat(response.deletedImageCount()).isEqualTo(2L);
        assertThat(response.deletedWeight()).isFalse();
        verify(mnistImageStorage, never()).delete("   ");
        verify(mnistImageStorage).delete("mnist/2/image-2.png");
        verify(mnistTrainingStateDbService).resetDb(Optional.empty(), activeImages);
    }

    @Test
    void resetTrainingStateReturnsZeroWhenAlreadyInitialized() {
        MnistTrainingStateService mnistTrainingStateService = createService();

        given(mnistPersonalWeightsRepository.findByUserId(2L)).willReturn(Optional.empty());
        given(mnistUserImageRepository.findAllByUserIdAndIsDeletedFalse(2L)).willReturn(List.of());
        given(mnistTrainingStateDbService.resetDb(Optional.empty(), List.of()))
                .willReturn(new DeleteMnistTrainingStateResponse(0L, false));

        DeleteMnistTrainingStateResponse response = mnistTrainingStateService.resetTrainingState(2L);

        assertThat(response.deletedImageCount()).isZero();
        assertThat(response.deletedWeight()).isFalse();
    }

    @Test
    void resetTrainingStateThrowsInternalServerErrorWhenS3DeleteFails() {
        MnistTrainingStateService mnistTrainingStateService = createService();
        MnistUserImage image = new MnistUserImage(2L, 7, "mnist/2/image-1.png", 12345L, "image/png", 280, 280);

        given(mnistPersonalWeightsRepository.findByUserId(2L)).willReturn(Optional.empty());
        given(mnistUserImageRepository.findAllByUserIdAndIsDeletedFalse(2L)).willReturn(List.of(image));
        willThrow(new IllegalStateException("s3 failed"))
                .given(mnistImageStorage)
                .delete("mnist/2/image-1.png");

        assertThatThrownBy(() -> mnistTrainingStateService.resetTrainingState(2L))
                .isInstanceOf(BusinessException.class)
                .satisfies(exception -> {
                    BusinessException businessException = (BusinessException) exception;
                    assertThat(businessException.getStatus()).isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
                    assertThat(businessException.getMessage()).isEqualTo("?ì’•ì¾­ ?ã…»ìªŸåª›Â€ è«›ì’–ê¹®?ë‰ë’¿?ëˆë–Ž.");
                });

        verify(mnistTrainingStateDbService, never()).resetDb(any(), any());
    }

    private MnistTrainingStateService createService() {
        return new MnistTrainingStateService(
                mnistPersonalWeightsRepository,
                mnistUserImageRepository,
                mnistImageStorage,
                mnistTrainingStateDbService
        );
    }
}
