package com.ssafy.aida.global.exception;

import org.springframework.http.HttpStatus;

public class BusinessException extends RuntimeException {

    private final HttpStatus status;

    public BusinessException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public BusinessException(ErrorCode errorCode) {
        this(errorCode.getStatus(), errorCode.getMessage());
    }

    public HttpStatus getStatus() {
        return status;
    }
}
