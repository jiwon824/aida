package com.ssafy.aida.domain.user.dto;

public record SelectedCharacterResponse(
        Long characterId,
        String name,
        String imageUrl
) {

    public static SelectedCharacterResponse from(Long characterId, String name, String imageUrl) {
        return new SelectedCharacterResponse(characterId, name, imageUrl);
    }
}
