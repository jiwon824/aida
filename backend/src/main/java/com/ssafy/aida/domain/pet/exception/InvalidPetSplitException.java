package com.ssafy.aida.domain.pet.exception;

public class InvalidPetSplitException extends RuntimeException {

    public InvalidPetSplitException(String value) {
        super("지원하지 않는 Pet split 값입니다: " + value);
    }
}
