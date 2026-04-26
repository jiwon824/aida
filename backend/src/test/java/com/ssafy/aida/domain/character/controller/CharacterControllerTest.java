package com.ssafy.aida.domain.character.controller;

import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.ssafy.aida.domain.character.dto.CharacterListItemResponse;
import com.ssafy.aida.domain.character.dto.GetCharactersResponse;
import com.ssafy.aida.domain.character.service.CharacterService;
import com.ssafy.aida.global.exception.GlobalExceptionHandler;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

@ExtendWith(MockitoExtension.class)
class CharacterControllerTest {

    @Mock
    private CharacterService characterService;

    private MockMvc mockMvc;
    private String successMessage;

    @BeforeEach
    void setUp() {
        CharacterController controller = new CharacterController(characterService);
        successMessage = (String) ReflectionTestUtils.getField(controller, "SUCCESS_MESSAGE");

        mockMvc = MockMvcBuilders
                .standaloneSetup(controller)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void getCharactersReturnsCharacterList() throws Exception {
        GetCharactersResponse response = new GetCharactersResponse(List.of(
                new CharacterListItemResponse(1L, "basic", "기본 캐릭터", "/images/characters/basic.png", "기본 캐릭터")
        ));

        given(characterService.getCharacters()).willReturn(response);

        mockMvc.perform(get("/api/characters"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value(successMessage))
                .andExpect(jsonPath("$.data.characters[0].characterId").value(1))
                .andExpect(jsonPath("$.data.characters[0].code").value("basic"))
                .andExpect(jsonPath("$.data.characters[0].name").value("기본 캐릭터"))
                .andExpect(jsonPath("$.data.characters[0].imageUrl").value("/images/characters/basic.png"))
                .andExpect(jsonPath("$.data.characters[0].description").value("기본 캐릭터"));

        verify(characterService).getCharacters();
    }

    @Test
    void getCharactersReturnsEmptyArrayWhenNoCharactersExist() throws Exception {
        given(characterService.getCharacters()).willReturn(new GetCharactersResponse(List.of()));

        mockMvc.perform(get("/api/characters"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value(successMessage))
                .andExpect(jsonPath("$.data.characters").isArray())
                .andExpect(jsonPath("$.data.characters").isEmpty());

        verify(characterService).getCharacters();
    }
}
