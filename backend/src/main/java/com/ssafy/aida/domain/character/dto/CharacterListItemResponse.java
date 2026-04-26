package com.ssafy.aida.domain.character.dto;

import com.ssafy.aida.domain.character.entity.Character;

public record CharacterListItemResponse(
        Long characterId,
        String code,
        String name,
        String imageUrl,
        String description
) {

    public static CharacterListItemResponse from(Character character) {
        return new CharacterListItemResponse(
                character.getId(),
                character.getCode(),
                character.getName(),
                character.getImageUrl(),
                character.getDescription()
        );
    }
}
