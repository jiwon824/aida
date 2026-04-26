package com.ssafy.aida.domain.mnist.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.aida.domain.auth.dto.LoginRequest;
import com.ssafy.aida.domain.auth.dto.SignupRequest;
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
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static com.ssafy.aida.support.CsrfTestHelper.getCsrfToken;

@SpringBootTest
@AutoConfigureMockMvc
class MnistTrainingStateSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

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
        Cookie sessionCookie = signupAndLogin("mnist-training-state00", "mnist-training-user00");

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

    private Cookie signupAndLogin(String loginId, String nickname) throws Exception {
        signup(loginId, nickname);
        return login(loginId);
    }

    private void signup(String loginId, String nickname) throws Exception {
        CsrfTokenContext csrfToken = getCsrfToken(mockMvc, objectMapper);
        SignupRequest request = new SignupRequest(loginId, nickname, "test1234!", "test1234!");

        mockMvc.perform(post("/api/auth/signup")
                        .header(csrfToken.headerName(), csrfToken.token())
                        .cookie(csrfToken.cookie())
                        .contentType(org.springframework.http.MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated());
    }

    private Cookie login(String loginId) throws Exception {
        CsrfTokenContext csrfToken = getCsrfToken(mockMvc, objectMapper);
        LoginRequest request = new LoginRequest(loginId, "test1234!");

        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .header(csrfToken.headerName(), csrfToken.token())
                        .cookie(csrfToken.cookie())
                        .contentType(org.springframework.http.MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andReturn();

        Cookie sessionCookie = result.getResponse().getCookie("AIDASESSION");
        assertThat(sessionCookie).isNotNull();
        return sessionCookie;
    }
}
