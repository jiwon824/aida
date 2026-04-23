package com.ssafy.aida.domain.user;

import static com.ssafy.aida.support.CsrfTestHelper.getCsrfToken;
import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.aida.domain.auth.dto.LoginRequest;
import com.ssafy.aida.domain.auth.dto.SignupRequest;
import com.ssafy.aida.domain.character.entity.Character;
import com.ssafy.aida.domain.character.repository.CharacterRepository;
import com.ssafy.aida.domain.user.entity.User;
import com.ssafy.aida.domain.user.repository.UserRepository;
import com.ssafy.aida.support.CsrfTestHelper.CsrfTokenContext;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
class UserProfileIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CharacterRepository characterRepository;

    @Test
    void getMyProfileReturnsUnauthorizedWithoutSession() throws Exception {
        mockMvc.perform(get("/api/users/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message").value("인증이 필요합니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void getMyProfileReturnsProfileWithNullSelectedCharacterAfterLogin() throws Exception {
        Cookie sessionCookie = signupAndLogin("profile-null01", "profile-null-user1");

        MvcResult result = mockMvc.perform(get("/api/users/me")
                        .cookie(sessionCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value("프로필 조회가 완료되었습니다."))
                .andExpect(jsonPath("$.data.loginId").value("profile-null01"))
                .andExpect(jsonPath("$.data.nickname").value("profile-null-user1"))
                .andExpect(jsonPath("$.data.selectedCharacter").doesNotExist())
                .andReturn();

        assertThat(result.getResponse().getContentAsString()).doesNotContain("passwordHash");
    }

    @Test
    void getMyProfileReturnsSelectedCharacterAfterLogin() throws Exception {
        signup("profile-character01", "profile-character-user1");
        Character character = characterRepository.findAll().stream()
                .filter(candidate -> candidate.isActive())
                .findFirst()
                .orElseThrow();
        User user = userRepository.findByLoginId("profile-character01").orElseThrow();
        ReflectionTestUtils.setField(user, "selectedCharacterId", character.getId());
        userRepository.saveAndFlush(user);

        Cookie sessionCookie = login("profile-character01");

        mockMvc.perform(get("/api/users/me")
                        .cookie(sessionCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.data.loginId").value("profile-character01"))
                .andExpect(jsonPath("$.data.selectedCharacter.characterId").value(character.getId()))
                .andExpect(jsonPath("$.data.selectedCharacter.name").value(character.getName()))
                .andExpect(jsonPath("$.data.selectedCharacter.imageUrl").value(character.getImageUrl()))
                .andExpect(jsonPath("$.data.passwordHash").doesNotExist());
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
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated());
    }

    private Cookie login(String loginId) throws Exception {
        CsrfTokenContext csrfToken = getCsrfToken(mockMvc, objectMapper);
        LoginRequest request = new LoginRequest(loginId, "test1234!");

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
}
