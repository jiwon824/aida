package com.ssafy.aida.domain.pet.dto;

import com.ssafy.aida.domain.pet.model.PetImageGroupTag;
import com.ssafy.aida.domain.pet.model.PetLabel;
import java.util.Objects;

public record PetImageResponse(
        Long imageId,
        String label,
        String groupTag,
        String imageUrl,
        String colorTag,
        String backgroundTag
) {

    public static PetImageResponse of(
            Long imageId,
            PetLabel label,
            PetImageGroupTag groupTag,
            String imageUrl,
            String colorTag,
            String backgroundTag
    ) {
        return new PetImageResponse(
                imageId,
                label.name(),
                groupTag.name(),
                Objects.requireNonNull(imageUrl, "imageUrl must not be null"),
                colorTag,
                backgroundTag
        );
    }
}
