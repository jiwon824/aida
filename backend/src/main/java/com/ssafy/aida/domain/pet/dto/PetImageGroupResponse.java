package com.ssafy.aida.domain.pet.dto;

import com.ssafy.aida.domain.pet.model.PetImageGroupTag;
import com.ssafy.aida.domain.pet.model.PetLabel;
import java.util.List;
import java.util.Objects;

public record PetImageGroupResponse(
        String groupTag,
        String label,
        int requestedCount,
        List<PetImageResponse> images
) {

    public static PetImageGroupResponse of(
            PetImageGroupTag groupTag,
            PetLabel label,
            int requestedCount,
            List<PetImageResponse> images
    ) {
        return new PetImageGroupResponse(
                groupTag.name(),
                label.name(),
                requestedCount,
                Objects.requireNonNull(images, "images must not be null")
        );
    }
}
