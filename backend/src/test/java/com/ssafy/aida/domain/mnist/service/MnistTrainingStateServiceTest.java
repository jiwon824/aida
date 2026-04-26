package com.ssafy.aida.domain.mnist.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.BDDMockito.given;

import com.ssafy.aida.domain.mnist.dto.GetMnistTrainingStateResponse;
import com.ssafy.aida.domain.mnist.entity.MnistPersonalWeights;
import com.ssafy.aida.domain.mnist.repository.MnistPersonalWeightsRepository;
import com.ssafy.aida.domain.mnist.repository.MnistUserImageRepository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class MnistTrainingStateServiceTest {

    @Mock
    private MnistPersonalWeightsRepository mnistPersonalWeightsRepository;

    @Mock
    private MnistUserImageRepository mnistUserImageRepository;

    @Test
    void getTrainingStateReturnsTrainedWhenPersonalWeightsExist() {
        MnistTrainingStateService mnistTrainingStateService = new MnistTrainingStateService(
                mnistPersonalWeightsRepository,
                mnistUserImageRepository
        );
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
        MnistTrainingStateService mnistTrainingStateService = new MnistTrainingStateService(
                mnistPersonalWeightsRepository,
                mnistUserImageRepository
        );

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
        MnistTrainingStateService mnistTrainingStateService = new MnistTrainingStateService(
                mnistPersonalWeightsRepository,
                mnistUserImageRepository
        );

        given(mnistUserImageRepository.countByUserIdAndIsDeletedFalse(2L)).willReturn(3L);
        given(mnistPersonalWeightsRepository.findByUserId(2L)).willReturn(Optional.empty());

        GetMnistTrainingStateResponse response = mnistTrainingStateService.getTrainingState(2L);

        assertThat(response.trained()).isFalse();
        assertThat(response.imageCount()).isEqualTo(3L);
        assertThat(response.bestAccuracy()).isNull();
        assertThat(response.lastTrainedAt()).isNull();
    }
}
