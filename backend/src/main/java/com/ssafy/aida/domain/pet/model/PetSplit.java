package com.ssafy.aida.domain.pet.model;

import com.ssafy.aida.domain.pet.exception.InvalidPetSplitException;
import java.util.Arrays;

public enum PetSplit {
    TRAIN_STAGE1("train_stage1"),
    TEST("test"),
    TRAIN_STAGE2("train_stage2");

    private final String code;

    PetSplit(String code) {
        this.code = code;
    }

    public static PetSplit from(String value) {
        return Arrays.stream(values())
                .filter(split -> split.code.equals(value))
                .findFirst()
                .orElseThrow(() -> new InvalidPetSplitException(value));
    }

    public String getCode() {
        return code;
    }
}
