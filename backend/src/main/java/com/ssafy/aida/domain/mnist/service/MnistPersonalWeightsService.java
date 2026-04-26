package com.ssafy.aida.domain.mnist.service;

import com.ssafy.aida.domain.mnist.dto.GetMnistPersonalWeightsResponse;
import com.ssafy.aida.domain.mnist.entity.MnistPersonalWeights;
import com.ssafy.aida.domain.mnist.repository.MnistPersonalWeightsRepository;
import com.ssafy.aida.domain.mnist.validation.MnistWeightsPayloadValidator;
import java.math.BigDecimal;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MnistPersonalWeightsService {

    private final MnistPersonalWeightsRepository mnistPersonalWeightsRepository;
    private final MnistWeightsPayloadValidator mnistWeightsPayloadValidator;

    public MnistPersonalWeightsService(
            MnistPersonalWeightsRepository mnistPersonalWeightsRepository,
            MnistWeightsPayloadValidator mnistWeightsPayloadValidator
    ) {
        this.mnistPersonalWeightsRepository = mnistPersonalWeightsRepository;
        this.mnistWeightsPayloadValidator = mnistWeightsPayloadValidator;
    }

    @Transactional
    public MnistPersonalWeights saveOrUpdate(Long userId, String weightsJson, BigDecimal bestAccuracy) {
        mnistWeightsPayloadValidator.validate(weightsJson);

        return mnistPersonalWeightsRepository.findByUserId(userId)
                .map(existing -> {
                    existing.update(weightsJson, bestAccuracy);
                    return mnistPersonalWeightsRepository.save(existing);
                })
                .orElseGet(() -> mnistPersonalWeightsRepository.save(
                        new MnistPersonalWeights(userId, weightsJson, bestAccuracy)
                ));
    }

    @Transactional(readOnly = true)
    public GetMnistPersonalWeightsResponse getPersonalWeights(Long userId) {
        return mnistPersonalWeightsRepository.findByUserId(userId)
                .map(weights -> GetMnistPersonalWeightsResponse.of(
                        weights.getWeightsJson(),
                        weights.getBestAccuracy(),
                        weights.getUpdatedAt()
                ))
                .orElseGet(GetMnistPersonalWeightsResponse::empty);
    }
}
