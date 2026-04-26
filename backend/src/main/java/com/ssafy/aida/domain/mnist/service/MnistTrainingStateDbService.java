package com.ssafy.aida.domain.mnist.service;

import com.ssafy.aida.domain.mnist.dto.DeleteMnistTrainingStateResponse;
import com.ssafy.aida.domain.mnist.entity.MnistPersonalWeights;
import com.ssafy.aida.domain.mnist.entity.MnistUserImage;
import com.ssafy.aida.domain.mnist.repository.MnistPersonalWeightsRepository;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MnistTrainingStateDbService {

    private final MnistPersonalWeightsRepository mnistPersonalWeightsRepository;

    public MnistTrainingStateDbService(MnistPersonalWeightsRepository mnistPersonalWeightsRepository) {
        this.mnistPersonalWeightsRepository = mnistPersonalWeightsRepository;
    }

    @Transactional
    public DeleteMnistTrainingStateResponse resetDb(
            Optional<MnistPersonalWeights> personalWeights,
            List<MnistUserImage> activeImages
    ) {
        personalWeights.ifPresent(mnistPersonalWeightsRepository::delete);
        activeImages.forEach(MnistUserImage::softDelete);

        return new DeleteMnistTrainingStateResponse(
                activeImages.size(),
                personalWeights.isPresent()
        );
    }
}
