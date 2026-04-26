package com.ssafy.aida.domain.pet.dto;

import com.ssafy.aida.domain.pet.model.PetImageGroupTag;
import com.ssafy.aida.domain.pet.model.PetLabel;
import java.time.LocalDateTime;
import java.util.Objects;

public record PetImageResponse(
        Long id,
        String label,
        String split,
        String groupTag,
        String imageUrl,
        String contentType,
        LocalDateTime createdAt,
        String colorTag,
        String backgroundTag
) {

    public static PetImageResponse of(
            Long id,
            PetLabel label,
            String split,
            PetImageGroupTag groupTag,
            String imageUrl,
            String contentType,
            LocalDateTime createdAt,
            String colorTag,
            String backgroundTag
    ) {
        return new PetImageResponse(
                id,
                label.name(),
                Objects.requireNonNull(split, "split must not be null"),
                groupTag.name(),
                Objects.requireNonNull(imageUrl, "imageUrl must not be null"),
                contentType,
                createdAt,
                colorTag,
                backgroundTag
        );
    }
}
