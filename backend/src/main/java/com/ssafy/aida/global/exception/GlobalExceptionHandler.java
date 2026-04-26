package com.ssafy.aida.global.exception;

import com.ssafy.aida.domain.pet.exception.InvalidPetSplitException;
import com.ssafy.aida.global.response.GlobalApiResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);
    private static final String BAD_REQUEST_MESSAGE = "잘못된 요청입니다.";

    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<GlobalApiResponse<Void>> handleBusinessException(BusinessException exception) {
        HttpStatus status = exception.getStatus();
        return ResponseEntity
                .status(status)
                .body(GlobalApiResponse.of(status.value(), exception.getMessage(), null));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<GlobalApiResponse<Void>> handleMethodArgumentNotValid() {
        HttpStatus status = HttpStatus.BAD_REQUEST;
        return ResponseEntity
                .status(status)
                .body(GlobalApiResponse.of(status.value(), BAD_REQUEST_MESSAGE, null));
    }

    @ExceptionHandler(InvalidPetSplitException.class)
    public ResponseEntity<GlobalApiResponse<Void>> handleInvalidPetSplitException() {
        HttpStatus status = HttpStatus.BAD_REQUEST;
        return ResponseEntity
                .status(status)
                .body(GlobalApiResponse.of(status.value(), BAD_REQUEST_MESSAGE, null));
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<GlobalApiResponse<Void>> handleHttpMessageNotReadable(
            HttpMessageNotReadableException exception
    ) {
        log.debug("Request body could not be read.", exception);

        HttpStatus status = HttpStatus.BAD_REQUEST;
        return ResponseEntity
                .status(status)
                .body(GlobalApiResponse.of(status.value(), BAD_REQUEST_MESSAGE, null));
    }

    @ExceptionHandler({
            MissingServletRequestParameterException.class,
            MissingServletRequestPartException.class,
            MethodArgumentTypeMismatchException.class,
            MaxUploadSizeExceededException.class,
            MultipartException.class
    })
    public ResponseEntity<GlobalApiResponse<Void>> handleBadRequestExceptions(Exception exception) {
        log.debug("Request was invalid.", exception);

        HttpStatus status = HttpStatus.BAD_REQUEST;
        return ResponseEntity
                .status(status)
                .body(GlobalApiResponse.of(status.value(), BAD_REQUEST_MESSAGE, null));
    }
}
