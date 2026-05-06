package com.ssafy.aida.domain.learningscenario.entity;

import com.ssafy.aida.global.exception.BusinessException;
import java.util.Arrays;
import java.util.List;
import org.springframework.http.HttpStatus;

public enum LearningScenarioCode {
    PET,
    MNIST,
    RAG;

    public static final List<LearningScenarioCode> ORDERED_VALUES = List.of(values());

    public static LearningScenarioCode from(String value) {
        return Arrays.stream(values())
                .filter(code -> code.name().equalsIgnoreCase(value))
                .findFirst()
                .orElseThrow(() -> new BusinessException(HttpStatus.BAD_REQUEST, "유효하지 않은 시나리오 코드입니다."));
    }
}


