package com.ssafy.aida.domain.character.controller;

import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.ssafy.aida.domain.character.dto.GetCharactersResponse;
import com.ssafy.aida.domain.character.service.CharacterService;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class CharacterSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private CharacterService characterService;

    @Test
    void getCharactersReturnsOkWithoutAuthentication() throws Exception {
        given(characterService.getCharacters()).willReturn(new GetCharactersResponse(List.of()));

        mockMvc.perform(get("/api/characters"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.data.characters").isArray());
    }

    @Test
    void getCharactersReturnsOkWithoutCsrf() throws Exception {
        given(characterService.getCharacters()).willReturn(new GetCharactersResponse(List.of()));

        mockMvc.perform(get("/api/characters"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200));
    }
}
