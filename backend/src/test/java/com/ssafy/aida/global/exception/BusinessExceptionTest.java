package com.ssafy.aida.global.exception;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

class BusinessExceptionTest {

    @Test
    void preservesStatusAndMessageFromLegacyConstructor() {
        BusinessException exception = new BusinessException(
                HttpStatus.CONFLICT,
                "이미 존재하는 데이터입니다."
        );

        assertThat(exception.getStatus()).isEqualTo(HttpStatus.CONFLICT);
        assertThat(exception.getMessage()).isEqualTo("이미 존재하는 데이터입니다.");
    }

    @Test
    void createsResourceNotFoundExceptionFromErrorCode() {
        BusinessException exception = new BusinessException(ErrorCode.RESOURCE_NOT_FOUND);

        assertThat(exception.getStatus()).isEqualTo(HttpStatus.NOT_FOUND);
        assertThat(exception.getMessage()).isEqualTo("대상을 찾을 수 없습니다.");
    }

    @Test
    void createsDuplicateResourceExceptionFromErrorCode() {
        BusinessException exception = new BusinessException(ErrorCode.DUPLICATE_RESOURCE);

        assertThat(exception.getStatus()).isEqualTo(HttpStatus.CONFLICT);
        assertThat(exception.getMessage()).isEqualTo("이미 존재하는 데이터입니다.");
    }
}
