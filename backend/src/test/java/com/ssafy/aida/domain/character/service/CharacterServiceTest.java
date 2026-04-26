package com.ssafy.aida.domain.character.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.BDDMockito.given;

import com.ssafy.aida.domain.character.dto.GetCharactersResponse;
import com.ssafy.aida.domain.character.entity.Character;
import com.ssafy.aida.domain.character.repository.CharacterRepository;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class CharacterServiceTest {

    @Mock
    private CharacterRepository characterRepository;

    @InjectMocks
    private CharacterService characterService;

    @Test
    void getCharactersReturnsOnlyActiveCharactersInSortedOrder() {
        Character rabbit = character(2L, "rabbit", "Rabbit", "/images/characters/rabbit.png", "토끼", true, 1);
        Character bear = character(3L, "bear", "Bear", "/images/characters/bear.png", null, true, 2);

        given(characterRepository.findAllByIsActiveTrueOrderBySortOrderAscIdAsc())
                .willReturn(List.of(rabbit, bear));

        GetCharactersResponse response = characterService.getCharacters();

        assertThat(response.characters()).hasSize(2);
        assertThat(response.characters().get(0).characterId()).isEqualTo(2L);
        assertThat(response.characters().get(0).code()).isEqualTo("rabbit");
        assertThat(response.characters().get(1).characterId()).isEqualTo(3L);
        assertThat(response.characters().get(1).description()).isNull();
    }

    @Test
    void getCharactersReturnsEmptyArrayWhenNoActiveCharactersExist() {
        given(characterRepository.findAllByIsActiveTrueOrderBySortOrderAscIdAsc())
                .willReturn(List.of());

        GetCharactersResponse response = characterService.getCharacters();

        assertThat(response.characters()).isEmpty();
    }

    @Test
    void getCharactersSupportsSecondaryIdOrderingForSameSortOrder() {
        Character first = character(1L, "cat", "Cat", "/images/characters/cat.png", "고양이", true, 1);
        Character second = character(2L, "dog", "Dog", "/images/characters/dog.png", "강아지", true, 1);

        given(characterRepository.findAllByIsActiveTrueOrderBySortOrderAscIdAsc())
                .willReturn(List.of(first, second));

        GetCharactersResponse response = characterService.getCharacters();

        assertThat(response.characters()).extracting("characterId")
                .containsExactly(1L, 2L);
    }

    private Character character(
            Long id,
            String code,
            String name,
            String imageUrl,
            String description,
            boolean isActive,
            int sortOrder
    ) {
        Character character = new Character(code, name, imageUrl, description, isActive, sortOrder);
        ReflectionTestUtils.setField(character, "id", id);
        return character;
    }
}
