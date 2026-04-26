package com.ssafy.aida.domain.mnist.service;

import com.ssafy.aida.domain.mnist.dto.DeleteMnistTrainingStateResponse;
import com.ssafy.aida.domain.mnist.dto.GetMnistTrainingStateResponse;
import com.ssafy.aida.domain.mnist.entity.MnistPersonalWeights;
import com.ssafy.aida.domain.mnist.entity.MnistUserImage;
import com.ssafy.aida.domain.mnist.repository.MnistPersonalWeightsRepository;
import com.ssafy.aida.domain.mnist.repository.MnistUserImageRepository;
import com.ssafy.aida.global.exception.BusinessException;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;

@Service
public class MnistTrainingStateService {

    private static final String INTERNAL_SERVER_ERROR_MESSAGE = "?ì’•ì¾­ ?ã…»ìªŸåª›Â€ è«›ì’–ê¹®?ë‰ë’¿?ëˆë–Ž.";

    private final MnistPersonalWeightsRepository mnistPersonalWeightsRepository;
    private final MnistUserImageRepository mnistUserImageRepository;
    private final MnistImageStorage mnistImageStorage;
    private final MnistTrainingStateDbService mnistTrainingStateDbService;

    public MnistTrainingStateService(
            MnistPersonalWeightsRepository mnistPersonalWeightsRepository,
            MnistUserImageRepository mnistUserImageRepository,
            MnistImageStorage mnistImageStorage,
            MnistTrainingStateDbService mnistTrainingStateDbService
    ) {
        this.mnistPersonalWeightsRepository = mnistPersonalWeightsRepository;
        this.mnistUserImageRepository = mnistUserImageRepository;
        this.mnistImageStorage = mnistImageStorage;
        this.mnistTrainingStateDbService = mnistTrainingStateDbService;
    }

    @Transactional(readOnly = true)
    public GetMnistTrainingStateResponse getTrainingState(Long userId) {
        long imageCount = mnistUserImageRepository.countByUserIdAndIsDeletedFalse(userId);

        return mnistPersonalWeightsRepository.findByUserId(userId)
                .map(weights -> toTrainedResponse(imageCount, weights))
                .orElseGet(() -> GetMnistTrainingStateResponse.untrained(imageCount));
    }

    private GetMnistTrainingStateResponse toTrainedResponse(long imageCount, MnistPersonalWeights weights) {
        return GetMnistTrainingStateResponse.trained(
                imageCount,
                weights.getBestAccuracy(),
                weights.getUpdatedAt()
        );
    }

    public DeleteMnistTrainingStateResponse resetTrainingState(Long userId) {
        Optional<MnistPersonalWeights> personalWeights = mnistPersonalWeightsRepository.findByUserId(userId);
        List<MnistUserImage> activeImages = mnistUserImageRepository.findAllByUserIdAndIsDeletedFalse(userId);

        deleteS3Objects(activeImages);

        return mnistTrainingStateDbService.resetDb(personalWeights, activeImages);
    }

    private void deleteS3Objects(List<MnistUserImage> activeImages) {
        try {
            activeImages.stream()
                    .map(MnistUserImage::getS3Key)
                    .filter(this::hasText)
                    .forEach(mnistImageStorage::delete);
        } catch (RuntimeException exception) {
            throw internalServerError();
        }
    }

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

    private BusinessException internalServerError() {
        return new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR, INTERNAL_SERVER_ERROR_MESSAGE);
    }
}
