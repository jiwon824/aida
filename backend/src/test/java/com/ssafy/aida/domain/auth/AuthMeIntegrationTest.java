package com.ssafy.aida.domain.auth;

import static com.ssafy.aida.support.CsrfTestHelper.getCsrfToken;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.aida.domain.auth.dto.LoginRequest;
import com.ssafy.aida.domain.auth.dto.SignupRequest;
import com.ssafy.aida.domain.character.entity.Character;
import com.ssafy.aida.domain.character.repository.CharacterRepository;
import com.ssafy.aida.support.CsrfTestHelper.CsrfTokenContext;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
class AuthMeIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private CharacterRepository characterRepository;

    @Test
    void meReturnsAnonymousWithoutAuthentication() throws Exception {
        var result = mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value("세션 확인이 완료되었습니다."))
                .andExpect(jsonPath("$.data.authenticated").value(false))
                .andExpect(jsonPath("$.data.user").doesNotExist())
                .andReturn();

        assertThat(result.getResponse().getHeader(HttpHeaders.SET_COOKIE)).isNull();
    }

    @Test
    void meReturnsAuthenticatedUserAfterLoginWithSameSession() throws Exception {
        CsrfTokenContext signupCsrfToken = getCsrfToken(mockMvc, objectMapper);
        Character character = activeCharacter();
        SignupRequest signupRequest = new SignupRequest("meuser1", "1234", "1234", character.getId());
        mockMvc.perform(post("/api/auth/signup")
                        .header(signupCsrfToken.headerName(), signupCsrfToken.token())
                        .cookie(signupCsrfToken.cookie())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(signupRequest)))
                .andExpect(status().isCreated());

        CsrfTokenContext loginCsrfToken = getCsrfToken(mockMvc, objectMapper);
        LoginRequest loginRequest = new LoginRequest("meuser1", "1234");
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .header(loginCsrfToken.headerName(), loginCsrfToken.token())
                        .cookie(loginCsrfToken.cookie())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn();

        Cookie sessionCookie = loginResult.getResponse().getCookie("AIDASESSION");
        assertThat(sessionCookie).isNotNull();

        mockMvc.perform(get("/api/auth/me")
                        .cookie(sessionCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value("세션 확인이 완료되었습니다."))
                .andExpect(jsonPath("$.data.authenticated").value(true))
                .andExpect(jsonPath("$.data.user.loginId").doesNotExist())
                .andExpect(jsonPath("$.data.user.nickname").value("meuser1"))
                .andExpect(jsonPath("$.data.user.selectedCharacter.characterId").value(character.getId()));
    }

    private Character activeCharacter() {
        return characterRepository.findAll().stream()
                .filter(Character::isActive)
                .findFirst()
                .orElseThrow();
    }
}
