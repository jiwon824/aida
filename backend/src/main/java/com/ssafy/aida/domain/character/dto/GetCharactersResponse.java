package com.ssafy.aida.domain.character.dto;

import java.util.List;

public record GetCharactersResponse(
        List<CharacterListItemResponse> characters
) {
}
