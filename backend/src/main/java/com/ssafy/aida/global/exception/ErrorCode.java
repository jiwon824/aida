package com.ssafy.aida.global.exception;

import org.springframework.http.HttpStatus;

public enum ErrorCode {
    PET_IMAGE_SAMPLE_NOT_ENOUGH(HttpStatus.UNPROCESSABLE_ENTITY, "Pet 이미지가 부족합니다."),
    MNIST_PERSONAL_WEIGHTS_PAYLOAD_TOO_LARGE(HttpStatus.PAYLOAD_TOO_LARGE, "MNIST 개인 가중치 요청 본문이 허용 크기를 초과했습니다."),
    RESOURCE_NOT_FOUND(HttpStatus.NOT_FOUND, "대상을 찾을 수 없습니다."),
    DUPLICATE_RESOURCE(HttpStatus.CONFLICT, "이미 존재하는 데이터입니다."),
    VALIDATION_FAILED(HttpStatus.UNPROCESSABLE_ENTITY, "유효성 검증에 실패했습니다.");

    private final HttpStatus status;
    private final String message;

    ErrorCode(HttpStatus status, String message) {
        this.status = status;
        this.message = message;
    }

    public HttpStatus getStatus() {
        return status;
    }

    public String getMessage() {
        return message;
    }
}
