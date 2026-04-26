package com.ssafy.aida.domain.mnist.service;

import com.ssafy.aida.domain.mnist.dto.DeleteMnistTrainingStateResponse;
import com.ssafy.aida.domain.mnist.dto.GetMnistTrainingStateResponse;
import com.ssafy.aida.domain.mnist.entity.MnistPersonalWeights;
import com.ssafy.aida.domain.mnist.entity.MnistUserImage;
import com.ssafy.aida.domain.mnist.repository.MnistPersonalWeightsRepository;
import com.ssafy.aida.domain.mnist.repository.MnistUserImageRepository;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MnistTrainingStateService {

    private final MnistPersonalWeightsRepository mnistPersonalWeightsRepository;
    private final MnistUserImageRepository mnistUserImageRepository;
    private final MnistTrainingStateDbService mnistTrainingStateDbService;

    public MnistTrainingStateService(
            MnistPersonalWeightsRepository mnistPersonalWeightsRepository,
            MnistUserImageRepository mnistUserImageRepository,
            MnistTrainingStateDbService mnistTrainingStateDbService
    ) {
        this.mnistPersonalWeightsRepository = mnistPersonalWeightsRepository;
        this.mnistUserImageRepository = mnistUserImageRepository;
        this.mnistTrainingStateDbService = mnistTrainingStateDbService;
    }

    @Transactional(readOnly = true)
    public GetMnistTrainingStateResponse getTrainingState(Long userId) {
        long imageCount = mnistUserImageRepository.countByUserIdAndIsDeletedFalse(userId);

        return mnistPersonalWeightsRepository.findByUserId(userId)
                .map(weights -> toTrainedResponse(imageCount, weights))
                .orElseGet(() -> GetMnistTrainingStateResponse.untrained(imageCount));
    }

    public DeleteMnistTrainingStateResponse resetTrainingState(Long userId) {
        Optional<MnistPersonalWeights> personalWeights = mnistPersonalWeightsRepository.findByUserId(userId);
        List<MnistUserImage> activeImages = mnistUserImageRepository.findAllByUserIdAndIsDeletedFalse(userId);

        return mnistTrainingStateDbService.resetDb(personalWeights, activeImages);
    }

    private GetMnistTrainingStateResponse toTrainedResponse(long imageCount, MnistPersonalWeights weights) {
        return GetMnistTrainingStateResponse.trained(
                imageCount,
                weights.getBestAccuracy(),
                weights.getUpdatedAt()
        );
    }
}
