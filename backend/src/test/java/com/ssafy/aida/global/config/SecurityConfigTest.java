package com.ssafy.aida.global.config;

import static com.ssafy.aida.support.CsrfTestHelper.getCsrfToken;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.aida.AidaApplication;
import com.ssafy.aida.domain.auth.dto.LoginRequest;
import com.ssafy.aida.domain.auth.dto.SignupRequest;
import com.ssafy.aida.domain.character.entity.Character;
import com.ssafy.aida.domain.character.repository.CharacterRepository;
import com.ssafy.aida.global.response.GlobalApiResponse;
import com.ssafy.aida.support.CsrfTestHelper.CsrfTokenContext;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@SpringBootTest(classes = {
                AidaApplication.class,
                SecurityConfigTest.TestProtectedController.class
}, properties = {
                "management.endpoints.web.exposure.include=*",
                "management.endpoint.health.enabled=true"
})
@AutoConfigureMockMvc
class SecurityConfigTest {

        @Autowired
        private MockMvc mockMvc;

        @Autowired
        private ObjectMapper objectMapper;

        @Autowired
        private CharacterRepository characterRepository;

        @Test
        void authMePassesWithoutSession() throws Exception {
                mockMvc.perform(get("/api/auth/me"))
                                .andExpect(status().isOk());
        }

        @Test
        void csrfPassesWithoutSession() throws Exception {
                mockMvc.perform(get("/api/auth/csrf"))
                                .andExpect(status().isOk());
        }

        @Test
        void apiHealthPassesWithoutSession() throws Exception {
                mockMvc.perform(get("/api/health"))
                                .andExpect(status().isOk());
        }

        @Test
        void protectedApiReturnsGlobalUnauthorizedResponseWithoutSession() throws Exception {
                mockMvc.perform(get("/api/users/me"))
                                .andExpect(status().isUnauthorized())
                                .andExpect(jsonPath("$.status").value(401))
                                .andExpect(jsonPath("$.data").doesNotExist());
        }

        @Test
        void petRandomImagesApiRequiresAuthentication() throws Exception {
                MvcResult protectedApiResult = mockMvc.perform(get("/api/users/me"))
                                .andExpect(status().isUnauthorized())
                                .andReturn();
                String unauthorizedMessage = objectMapper
                                .readTree(protectedApiResult.getResponse().getContentAsString())
                                .path("message")
                                .asText();

                mockMvc.perform(get("/api/pet/splits/train_stage1/images/random"))
                                .andExpect(status().isUnauthorized())
                                .andExpect(jsonPath("$.status").value(401))
                                .andExpect(jsonPath("$.message").value(unauthorizedMessage))
                                .andExpect(jsonPath("$.data").doesNotExist());
        }

        @Test
        void protectedApiReachesControllerWithLoginSession() throws Exception {
                CsrfTokenContext signupCsrfToken = getCsrfToken(mockMvc, objectMapper);
                SignupRequest signupRequest = new SignupRequest("guard1", "1234", "1234", activeCharacter().getId());
                mockMvc.perform(post("/api/auth/signup")
                                .header(signupCsrfToken.headerName(), signupCsrfToken.token())
                                .cookie(signupCsrfToken.cookie())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(signupRequest)))
                                .andExpect(status().isCreated());

                CsrfTokenContext loginCsrfToken = getCsrfToken(mockMvc, objectMapper);
                LoginRequest loginRequest = new LoginRequest("guard1", "1234");
                MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                                .header(loginCsrfToken.headerName(), loginCsrfToken.token())
                                .cookie(loginCsrfToken.cookie())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(loginRequest)))
                                .andExpect(status().isOk())
                                .andReturn();

                Cookie sessionCookie = loginResult.getResponse().getCookie("AIDASESSION");
                assertThat(sessionCookie).isNotNull();

                mockMvc.perform(get("/api/test/protected")
                                .cookie(sessionCookie))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.status").value(200))
                                .andExpect(jsonPath("$.message").value("ok"))
                                .andExpect(jsonPath("$.data").value("user"));
        }

        @Test
        void protectedApiReturnsUnauthorizedAfterLogout() throws Exception {
                CsrfTokenContext signupCsrfToken = getCsrfToken(mockMvc, objectMapper);
                SignupRequest signupRequest = new SignupRequest("guard2", "1234", "1234", activeCharacter().getId());
                mockMvc.perform(post("/api/auth/signup")
                                .header(signupCsrfToken.headerName(), signupCsrfToken.token())
                                .cookie(signupCsrfToken.cookie())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(signupRequest)))
                                .andExpect(status().isCreated());

                CsrfTokenContext loginCsrfToken = getCsrfToken(mockMvc, objectMapper);
                LoginRequest loginRequest = new LoginRequest("guard2", "1234");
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
                mockMvc.perform(post("/api/auth/logout")
                                .header(logoutCsrfToken.headerName(), logoutCsrfToken.token())
                                .cookie(sessionCookie, logoutCsrfToken.cookie()))
                                .andExpect(status().isOk());

                mockMvc.perform(get("/api/users/me")
                                .cookie(sessionCookie))
                                .andExpect(status().isUnauthorized())
                                .andExpect(jsonPath("$.status").value(401))
                                .andExpect(jsonPath("$.data").doesNotExist());
        }

        @RestController
        static class TestProtectedController {

                @GetMapping("/api/test/protected")
                GlobalApiResponse<String> userMe() {
                        return GlobalApiResponse.of(200, "ok", "user");
                }
        }

        private Character activeCharacter() {
                return characterRepository.findAll().stream()
                                .filter(Character::isActive)
                                .findFirst()
                                .orElseThrow();
        }
}
