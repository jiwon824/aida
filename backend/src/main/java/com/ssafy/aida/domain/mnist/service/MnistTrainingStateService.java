package com.ssafy.aida.domain.mnist.service;

import com.ssafy.aida.domain.mnist.dto.GetMnistTrainingStateResponse;
import com.ssafy.aida.domain.mnist.entity.MnistPersonalWeights;
import com.ssafy.aida.domain.mnist.repository.MnistPersonalWeightsRepository;
import com.ssafy.aida.domain.mnist.repository.MnistUserImageRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MnistTrainingStateService {

    private final MnistPersonalWeightsRepository mnistPersonalWeightsRepository;
    private final MnistUserImageRepository mnistUserImageRepository;

    public MnistTrainingStateService(
            MnistPersonalWeightsRepository mnistPersonalWeightsRepository,
            MnistUserImageRepository mnistUserImageRepository
    ) {
        this.mnistPersonalWeightsRepository = mnistPersonalWeightsRepository;
        this.mnistUserImageRepository = mnistUserImageRepository;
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
}
