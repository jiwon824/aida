package com.ssafy.aida.domain.character.service;

import com.ssafy.aida.domain.character.dto.CharacterListItemResponse;
import com.ssafy.aida.domain.character.dto.GetCharactersResponse;
import com.ssafy.aida.domain.character.repository.CharacterRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CharacterService {

    private final CharacterRepository characterRepository;

    public CharacterService(CharacterRepository characterRepository) {
        this.characterRepository = characterRepository;
    }

    @Transactional(readOnly = true)
    public GetCharactersResponse getCharacters() {
        List<CharacterListItemResponse> characters = characterRepository
                .findAllByIsActiveTrueOrderBySortOrderAscIdAsc()
                .stream()
                .map(CharacterListItemResponse::from)
                .toList();

        return new GetCharactersResponse(characters);
    }
}
