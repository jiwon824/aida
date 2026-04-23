package com.ssafy.aida.domain.pet.dto;

import com.ssafy.aida.domain.pet.model.PetSplit;
import java.util.List;
import java.util.Objects;

public record PetRandomImagesResponse(
        String split,
        List<PetImageGroupResponse> groups
) {

    public static PetRandomImagesResponse of(PetSplit split, List<PetImageGroupResponse> groups) {
        return new PetRandomImagesResponse(
                Objects.requireNonNull(split, "split must not be null").getCode(),
                Objects.requireNonNull(groups, "groups must not be null")
        );
    }
}
