package com.ssafy.aida.domain.mnist.validation;

import com.ssafy.aida.global.exception.BusinessException;
import com.ssafy.aida.global.exception.ErrorCode;
import java.nio.charset.StandardCharsets;
import org.springframework.stereotype.Component;

@Component
public class MnistWeightsPayloadValidator {

    static final int MAX_WEIGHTS_JSON_BYTES = 7_500_000;

    public void validate(String weightsJson) {
        int byteLength = weightsJson.getBytes(StandardCharsets.UTF_8).length;

        if (byteLength > MAX_WEIGHTS_JSON_BYTES) {
            throw new BusinessException(ErrorCode.MNIST_PERSONAL_WEIGHTS_PAYLOAD_TOO_LARGE);
        }
    }
}
