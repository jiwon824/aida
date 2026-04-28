package com.ssafy.aida.domain.mnist.controller;

import static com.ssafy.aida.support.CsrfTestHelper.getCsrfToken;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.aida.domain.auth.dto.LoginRequest;
import com.ssafy.aida.domain.auth.dto.SignupRequest;
import com.ssafy.aida.domain.character.entity.Character;
import com.ssafy.aida.domain.character.repository.CharacterRepository;
import com.ssafy.aida.domain.mnist.dto.DeleteMnistTrainingStateResponse;
import com.ssafy.aida.domain.mnist.dto.GetMnistTrainingStateResponse;
import com.ssafy.aida.domain.mnist.service.MnistTrainingStateService;
import com.ssafy.aida.support.CsrfTestHelper.CsrfTokenContext;
import jakarta.servlet.http.Cookie;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
class MnistTrainingStateSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private CharacterRepository characterRepository;

    @MockBean
    private MnistTrainingStateService mnistTrainingStateService;

    @Test
    void getTrainingStateReturnsUnauthorizedWithoutSession() throws Exception {
        mockMvc.perform(get("/api/mnist/training-state"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message").value("인증이 필요합니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void getTrainingStateReturnsOkWithSessionWithoutCsrf() throws Exception {
        Cookie sessionCookie = signupAndLogin("unused", "mntrain0");

        given(mnistTrainingStateService.getTrainingState(anyLong()))
                .willReturn(GetMnistTrainingStateResponse.trained(
                        4L,
                        BigDecimal.valueOf(0.88),
                        LocalDateTime.of(2026, 4, 26, 13, 20, 0)
                ));

        mockMvc.perform(get("/api/mnist/training-state")
                        .cookie(sessionCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.data.trained").value(true))
                .andExpect(jsonPath("$.data.imageCount").value(4))
                .andExpect(jsonPath("$.data.bestAccuracy").value(0.88));
    }

    @Test
    void resetTrainingStateReturnsUnauthorizedWithoutSession() throws Exception {
        CsrfTokenContext csrfToken = getCsrfToken(mockMvc, objectMapper);

        mockMvc.perform(delete("/api/mnist/training-state")
                        .header(csrfToken.headerName(), csrfToken.token())
                        .cookie(csrfToken.cookie()))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message").value("인증이 필요합니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void resetTrainingStateReturnsForbiddenWithoutCsrfToken() throws Exception {
        Cookie sessionCookie = signupAndLogin("unused", "mntrain1");

        mockMvc.perform(delete("/api/mnist/training-state")
                        .cookie(sessionCookie))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.message").value("접근 권한이 없습니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void resetTrainingStateReturnsOkWithSessionAndCsrf() throws Exception {
        Cookie sessionCookie = signupAndLogin("unused", "mntrain2");
        CsrfTokenContext csrfToken = getCsrfToken(mockMvc, objectMapper);

        given(mnistTrainingStateService.resetTrainingState(anyLong()))
                .willReturn(new DeleteMnistTrainingStateResponse(3L, true));

        mockMvc.perform(delete("/api/mnist/training-state")
                        .header(csrfToken.headerName(), csrfToken.token())
                        .cookie(sessionCookie, csrfToken.cookie()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.data.deletedImageCount").value(3))
                .andExpect(jsonPath("$.data.deletedWeight").value(true));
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
