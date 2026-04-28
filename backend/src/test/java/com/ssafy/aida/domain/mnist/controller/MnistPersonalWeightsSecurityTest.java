package com.ssafy.aida.domain.mnist.controller;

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
import com.ssafy.aida.domain.mnist.dto.SaveMnistPersonalWeightsRequest;
import com.ssafy.aida.support.CsrfTestHelper.CsrfTokenContext;
import jakarta.servlet.http.Cookie;
import java.math.BigDecimal;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
class MnistPersonalWeightsSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private CharacterRepository characterRepository;

    @Test
    void getPersonalWeightsReturnsUnauthorizedWithoutSession() throws Exception {
        mockMvc.perform(get("/api/mnist/personal-weights"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message").value("인증이 필요합니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void savePersonalWeightsReturnsUnauthorizedWithoutSession() throws Exception {
        CsrfTokenContext csrfToken = getCsrfToken(mockMvc, objectMapper);
        SaveMnistPersonalWeightsRequest request = new SaveMnistPersonalWeightsRequest(
                "{\"dense_2\":{\"weights\":[0.1],\"biases\":[0.2]}}",
                BigDecimal.valueOf(0.91)
        );

        mockMvc.perform(post("/api/mnist/personal-weights")
                        .header(csrfToken.headerName(), csrfToken.token())
                        .cookie(csrfToken.cookie())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message").value("인증이 필요합니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void savePersonalWeightsReturnsForbiddenWithoutCsrfToken() throws Exception {
        Cookie sessionCookie = signupAndLogin("unused", "mnwgt1");
        SaveMnistPersonalWeightsRequest request = new SaveMnistPersonalWeightsRequest(
                "{\"dense_2\":{\"weights\":[0.1],\"biases\":[0.2]}}",
                BigDecimal.valueOf(0.91)
        );

        mockMvc.perform(post("/api/mnist/personal-weights")
                        .cookie(sessionCookie)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.message").value("접근 권한이 없습니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    private Cookie signupAndLogin(String ignoredLoginId, String nickname) throws Exception {
        signup(nickname);
        return login(nickname);
    }

    private void signup(String nickname) throws Exception {
        CsrfTokenContext csrfToken = getCsrfToken(mockMvc, objectMapper);
        SignupRequest request = new SignupRequest(nickname, "1234", "1234", activeCharacter().getId());

        mockMvc.perform(post("/api/auth/signup")
                        .header(csrfToken.headerName(), csrfToken.token())
                        .cookie(csrfToken.cookie())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated());
    }

    private Cookie login(String nickname) throws Exception {
        CsrfTokenContext csrfToken = getCsrfToken(mockMvc, objectMapper);
        LoginRequest request = new LoginRequest(nickname, "1234");

        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .header(csrfToken.headerName(), csrfToken.token())
                        .cookie(csrfToken.cookie())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andReturn();

        Cookie sessionCookie = result.getResponse().getCookie("AIDASESSION");
        assertThat(sessionCookie).isNotNull();
        return sessionCookie;
    }

    private Character activeCharacter() {
        return characterRepository.findAll().stream()
                .filter(Character::isActive)
                .findFirst()
                .orElseThrow();
    }
}
