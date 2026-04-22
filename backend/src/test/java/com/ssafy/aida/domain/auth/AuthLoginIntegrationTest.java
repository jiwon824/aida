package com.ssafy.aida.domain.auth;

import static com.ssafy.aida.support.CsrfTestHelper.getCsrfToken;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.aida.domain.auth.dto.LoginRequest;
import com.ssafy.aida.domain.auth.dto.SignupRequest;
import com.ssafy.aida.support.CsrfTestHelper.CsrfTokenContext;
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
class AuthLoginIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void loginAfterSignupReturnsSessionCookie() throws Exception {
        CsrfTokenContext signupCsrfToken = getCsrfToken(mockMvc, objectMapper);
        SignupRequest signupRequest = new SignupRequest("login01", "login-user1", "test1234!", "test1234!");
        mockMvc.perform(post("/api/auth/signup")
                        .header(signupCsrfToken.headerName(), signupCsrfToken.token())
                        .cookie(signupCsrfToken.cookie())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(signupRequest)))
                .andExpect(status().isCreated());

        CsrfTokenContext loginCsrfToken = getCsrfToken(mockMvc, objectMapper);
        LoginRequest loginRequest = new LoginRequest("login01", "test1234!");
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .header(loginCsrfToken.headerName(), loginCsrfToken.token())
                        .cookie(loginCsrfToken.cookie())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value("로그인이 완료되었습니다."))
                .andExpect(jsonPath("$.data.loginId").value("login01"))
                .andReturn();

        String setCookie = result.getResponse().getHeader(HttpHeaders.SET_COOKIE);
        assertThat(setCookie).isNotNull();
        assertThat(setCookie).contains("AIDASESSION=");
        assertThat(setCookie).doesNotContain("AIDASEESSION=");
        assertThat(setCookie).contains("HttpOnly");
        assertThat(setCookie.toLowerCase()).contains("samesite=lax");
        assertThat(setCookie).doesNotContain("; Secure");
    }

    @Test
    void loginRejectsUnknownLoginId() throws Exception {
        CsrfTokenContext csrfToken = getCsrfToken(mockMvc, objectMapper);
        LoginRequest request = new LoginRequest("unknown", "test1234!");

        mockMvc.perform(post("/api/auth/login")
                        .header(csrfToken.headerName(), csrfToken.token())
                        .cookie(csrfToken.cookie())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void loginRejectsWrongPassword() throws Exception {
        CsrfTokenContext signupCsrfToken = getCsrfToken(mockMvc, objectMapper);
        SignupRequest signupRequest = new SignupRequest("login02", "login-user2", "test1234!", "test1234!");
        mockMvc.perform(post("/api/auth/signup")
                        .header(signupCsrfToken.headerName(), signupCsrfToken.token())
                        .cookie(signupCsrfToken.cookie())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(signupRequest)))
                .andExpect(status().isCreated());

        CsrfTokenContext loginCsrfToken = getCsrfToken(mockMvc, objectMapper);
        LoginRequest loginRequest = new LoginRequest("login02", "wrong1234!");

        mockMvc.perform(post("/api/auth/login")
                        .header(loginCsrfToken.headerName(), loginCsrfToken.token())
                        .cookie(loginCsrfToken.cookie())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void loginRejectsInvalidBody() throws Exception {
        CsrfTokenContext csrfToken = getCsrfToken(mockMvc, objectMapper);
        LoginRequest request = new LoginRequest("login-invalid-body", "");

        mockMvc.perform(post("/api/auth/login")
                        .header(csrfToken.headerName(), csrfToken.token())
                        .cookie(csrfToken.cookie())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.data").doesNotExist());
    }
}
