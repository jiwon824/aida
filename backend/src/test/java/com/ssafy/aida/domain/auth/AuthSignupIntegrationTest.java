package com.ssafy.aida.domain.auth;

import static com.ssafy.aida.support.CsrfTestHelper.getCsrfToken;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.aida.domain.auth.dto.SignupRequest;
import com.ssafy.aida.support.CsrfTestHelper.CsrfTokenContext;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class AuthSignupIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void signupIsAccessibleWithoutAuthenticationWhenCsrfTokenExists() throws Exception {
        CsrfTokenContext csrfToken = getCsrfToken(mockMvc, objectMapper);
        SignupRequest request = new SignupRequest("ssafy02", "signup-user2", "test1234!", "test1234!");

        mockMvc.perform(post("/api/auth/signup")
                        .header(csrfToken.headerName(), csrfToken.token())
                        .cookie(csrfToken.cookie())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value(201))
                .andExpect(jsonPath("$.message").value("회원가입이 완료되었습니다."))
                .andExpect(jsonPath("$.data.loginId").value("ssafy02"));
    }

    @Test
    void signupRejectsDuplicateLoginId() throws Exception {
        SignupRequest firstRequest = new SignupRequest(
                "duplicate-login-id",
                "duplicate-login-user1",
                "test1234!",
                "test1234!"
        );
        SignupRequest duplicateRequest = new SignupRequest(
                "duplicate-login-id",
                "duplicate-login-user2",
                "test1234!",
                "test1234!"
        );

        performSignup(firstRequest)
                .andExpect(status().isCreated());

        performSignup(duplicateRequest)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void signupRejectsDuplicateNickname() throws Exception {
        SignupRequest firstRequest = new SignupRequest(
                "duplicate-nickname-login1",
                "duplicate-nickname",
                "test1234!",
                "test1234!"
        );
        SignupRequest duplicateRequest = new SignupRequest(
                "duplicate-nickname-login2",
                "duplicate-nickname",
                "test1234!",
                "test1234!"
        );

        performSignup(firstRequest)
                .andExpect(status().isCreated());

        performSignup(duplicateRequest)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void signupRejectsInvalidBody() throws Exception {
        SignupRequest request = new SignupRequest("", "invalid-signup-user", "test1234!", "test1234!");

        performSignup(request)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    private org.springframework.test.web.servlet.ResultActions performSignup(SignupRequest request) throws Exception {
        CsrfTokenContext csrfToken = getCsrfToken(mockMvc, objectMapper);

        return mockMvc.perform(post("/api/auth/signup")
                .header(csrfToken.headerName(), csrfToken.token())
                .cookie(csrfToken.cookie())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)));
    }
}
