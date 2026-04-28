package com.ssafy.aida.domain.auth;

import static com.ssafy.aida.support.CsrfTestHelper.getCsrfToken;
import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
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
class AuthLogoutIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private CharacterRepository characterRepository;

    @Test
    void logoutInvalidatesSessionAndExpiresSessionCookie() throws Exception {
        CsrfTokenContext signupCsrfToken = getCsrfToken(mockMvc, objectMapper);
        SignupRequest signupRequest = new SignupRequest("logout1", "1234", "1234", activeCharacter().getId());
        mockMvc.perform(post("/api/auth/signup")
                        .header(signupCsrfToken.headerName(), signupCsrfToken.token())
                        .cookie(signupCsrfToken.cookie())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(signupRequest)))
                .andExpect(status().isCreated());

        CsrfTokenContext loginCsrfToken = getCsrfToken(mockMvc, objectMapper);
        LoginRequest loginRequest = new LoginRequest("logout1", "1234");
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .header(loginCsrfToken.headerName(), loginCsrfToken.token())
                        .cookie(loginCsrfToken.cookie())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn();

        Cookie sessionCookie = loginResult.getResponse().getCookie("AIDASESSION");
        assertThat(sessionCookie).isNotNull();

        CsrfTokenContext logoutCsrfToken = getCsrfToken(mockMvc, objectMapper);
        MvcResult logoutResult = mockMvc.perform(post("/api/auth/logout")
                        .cookie(sessionCookie, logoutCsrfToken.cookie())
                        .header(logoutCsrfToken.headerName(), logoutCsrfToken.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value("로그아웃이 완료되었습니다."))
                .andExpect(jsonPath("$.data.loggedOut").value(true))
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("AIDASESSION=")))
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("Path=/")))
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("Max-Age=0")))
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("HttpOnly")))
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("SameSite=Lax")))
                .andReturn();

        String expiredCookie = logoutResult.getResponse().getHeader(HttpHeaders.SET_COOKIE);
        assertThat(expiredCookie).isNotNull();
        assertThat(expiredCookie).contains("AIDASESSION=");
        assertThat(expiredCookie).doesNotContain("AIDASEESSION=");
        assertThat(expiredCookie.toLowerCase()).contains("samesite=lax");
        assertThat(expiredCookie).doesNotContain("; Secure");

        mockMvc.perform(get("/api/auth/me")
                        .cookie(sessionCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value("세션 확인이 완료되었습니다."))
                .andExpect(jsonPath("$.data.authenticated").value(false))
                .andExpect(jsonPath("$.data.user").doesNotExist());

        CsrfTokenContext secondLogoutCsrfToken = getCsrfToken(mockMvc, objectMapper);
        mockMvc.perform(post("/api/auth/logout")
                        .cookie(sessionCookie, secondLogoutCsrfToken.cookie())
                        .header(secondLogoutCsrfToken.headerName(), secondLogoutCsrfToken.token()))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void logoutWithoutSessionReturnsUnauthorizedAndDoesNotCreateSessionCookie() throws Exception {
        CsrfTokenContext csrfToken = getCsrfToken(mockMvc, objectMapper);

        mockMvc.perform(post("/api/auth/logout")
                        .header(csrfToken.headerName(), csrfToken.token())
                        .cookie(csrfToken.cookie()))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.data").doesNotExist())
                .andExpect(header().doesNotExist(HttpHeaders.SET_COOKIE));
    }

    private Character activeCharacter() {
        return characterRepository.findAll().stream()
                .filter(Character::isActive)
                .findFirst()
                .orElseThrow();
    }
}
