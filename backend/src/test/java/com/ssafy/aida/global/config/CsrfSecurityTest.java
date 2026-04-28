package com.ssafy.aida.global.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.JsonNode;
import com.ssafy.aida.domain.auth.dto.LoginRequest;
import com.ssafy.aida.domain.auth.dto.SignupRequest;
import com.ssafy.aida.domain.character.entity.Character;
import com.ssafy.aida.domain.character.repository.CharacterRepository;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@TestPropertySource(properties = "spring.session.store-type=none")
class CsrfSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private CharacterRepository characterRepository;

    @Test
    void csrfTokenEndpointReturnsTokenBodyAndCookie() throws Exception {
        mockMvc.perform(get("/api/auth/csrf"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value("CSRF 토큰이 발급되었습니다."))
                .andExpect(jsonPath("$.data.headerName").value("X-CSRF-TOKEN"))
                .andExpect(jsonPath("$.data.token").isNotEmpty())
                .andExpect(cookie().exists("AIDA-CSRF-TOKEN"));
    }

    @Test
    void signupWithoutCsrfTokenReturnsForbidden() throws Exception {
        SignupRequest request = new SignupRequest("csrf1", "1234", "1234", activeCharacter().getId());

        mockMvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.message").value("접근 권한이 없습니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void signupWithCsrfTokenReachesSignupFlow() throws Exception {
        CsrfTokenContext csrfToken = getCsrfToken();
        SignupRequest request = new SignupRequest("csrf2", "1234", "1234", activeCharacter().getId());

        mockMvc.perform(post("/api/auth/signup")
                        .header(csrfToken.headerName(), csrfToken.token())
                        .cookie(csrfToken.cookie())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value(201))
                .andExpect(jsonPath("$.message").value("회원가입이 완료되었습니다."))
                .andExpect(jsonPath("$.data.loginId").doesNotExist())
                .andExpect(jsonPath("$.data.nickname").value("csrf2"));
    }

    @Test
    void loginWithoutCsrfTokenReturnsForbidden() throws Exception {
        LoginRequest request = new LoginRequest("unknown", "1234");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.message").value("접근 권한이 없습니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void logoutRequiresBothSessionAndCsrfToken() throws Exception {
        CsrfTokenContext signupCsrfToken = getCsrfToken();
        SignupRequest signupRequest = new SignupRequest("csrf3", "1234", "1234", activeCharacter().getId());
        mockMvc.perform(post("/api/auth/signup")
                        .header(signupCsrfToken.headerName(), signupCsrfToken.token())
                        .cookie(signupCsrfToken.cookie())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(signupRequest)))
                .andExpect(status().isCreated());

        CsrfTokenContext loginCsrfToken = getCsrfToken();
        LoginRequest loginRequest = new LoginRequest("csrf3", "1234");
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .header(loginCsrfToken.headerName(), loginCsrfToken.token())
                        .cookie(loginCsrfToken.cookie())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn();

        Cookie sessionCookie = loginResult.getResponse().getCookie("AIDASESSION");
        assertThat(sessionCookie).isNotNull();

        mockMvc.perform(post("/api/auth/logout")
                        .cookie(sessionCookie))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.message").value("접근 권한이 없습니다."))
                .andExpect(jsonPath("$.data").doesNotExist());

        CsrfTokenContext logoutCsrfToken = getCsrfToken();
        mockMvc.perform(post("/api/auth/logout")
                        .header(logoutCsrfToken.headerName(), logoutCsrfToken.token())
                        .cookie(sessionCookie, logoutCsrfToken.cookie()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value("로그아웃이 완료되었습니다."))
                .andExpect(jsonPath("$.data.loggedOut").value(true));
    }

    private CsrfTokenContext getCsrfToken() throws Exception {
        MvcResult result = mockMvc.perform(get("/api/auth/csrf"))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode data = objectMapper.readTree(result.getResponse().getContentAsString()).get("data");
        Cookie cookie = result.getResponse().getCookie("AIDA-CSRF-TOKEN");

        assertThat(cookie).isNotNull();

        return new CsrfTokenContext(
                data.get("headerName").asText(),
                data.get("token").asText(),
                cookie
        );
    }

    private record CsrfTokenContext(
            String headerName,
            String token,
            Cookie cookie
    ) {
    }

    private Character activeCharacter() {
        return characterRepository.findAll().stream()
                .filter(Character::isActive)
                .findFirst()
                .orElseThrow();
    }
}
