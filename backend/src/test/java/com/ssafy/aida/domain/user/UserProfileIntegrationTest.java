package com.ssafy.aida.domain.user;

import static com.ssafy.aida.support.CsrfTestHelper.getCsrfToken;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.aida.domain.auth.dto.LoginRequest;
import com.ssafy.aida.domain.auth.dto.SignupRequest;
import com.ssafy.aida.domain.character.entity.Character;
import com.ssafy.aida.domain.character.repository.CharacterRepository;
import com.ssafy.aida.domain.user.dto.UpdateMyProfileRequest;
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
    void getMyProfileReturnsProfileWithSelectedCharacterAfterSignupLogin() throws Exception {
        Character character = activeCharacter();
        Cookie sessionCookie = signupAndLogin("profile1");

        MvcResult result = mockMvc.perform(get("/api/users/me")
                        .cookie(sessionCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value("프로필 조회가 완료되었습니다."))
                .andExpect(jsonPath("$.data.loginId").doesNotExist())
                .andExpect(jsonPath("$.data.nickname").value("profile1"))
                .andExpect(jsonPath("$.data.selectedCharacter.characterId").value(character.getId()))
                .andExpect(jsonPath("$.data.selectedCharacter.name").value(character.getName()))
                .andExpect(jsonPath("$.data.selectedCharacter.imageUrl").value(character.getImageUrl()))
                .andReturn();

        assertThat(result.getResponse().getContentAsString()).doesNotContain("passwordHash");
    }

    @Test
    void getMyProfileReturnsSelectedCharacterAfterLogin() throws Exception {
        signup("profile2");
        Character character = characterRepository.findAll().stream()
                .filter(candidate -> candidate.isActive())
                .findFirst()
                .orElseThrow();
        User user = userRepository.findByNickname("profile2").orElseThrow();
        ReflectionTestUtils.setField(user, "selectedCharacterId", character.getId());
        userRepository.saveAndFlush(user);

        Cookie sessionCookie = login("profile2");

        mockMvc.perform(get("/api/users/me")
                        .cookie(sessionCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.data.loginId").doesNotExist())
                .andExpect(jsonPath("$.data.selectedCharacter.characterId").value(character.getId()))
                .andExpect(jsonPath("$.data.selectedCharacter.name").value(character.getName()))
                .andExpect(jsonPath("$.data.selectedCharacter.imageUrl").value(character.getImageUrl()))
                .andExpect(jsonPath("$.data.passwordHash").doesNotExist());
    }

    @Test
    void updateMyProfileReturnsUnauthorizedWithoutSession() throws Exception {
        CsrfTokenContext csrfToken = getCsrfToken(mockMvc, objectMapper);
        UpdateMyProfileRequest request = new UpdateMyProfileRequest(null);

        mockMvc.perform(patch("/api/users/me")
                        .header(csrfToken.headerName(), csrfToken.token())
                        .cookie(csrfToken.cookie())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void updateMyProfileReturnsForbiddenWithoutCsrfToken() throws Exception {
        Cookie sessionCookie = signupAndLogin("profile3");
        UpdateMyProfileRequest request = new UpdateMyProfileRequest(null);

        mockMvc.perform(patch("/api/users/me")
                        .cookie(sessionCookie)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());
    }

    @Test
    void updateMyProfileClearsSelectedCharacterAndGetMyProfileReflectsChange() throws Exception {
        signup("profile4");
        Character character = activeCharacter();
        User user = userRepository.findByNickname("profile4").orElseThrow();
        ReflectionTestUtils.setField(user, "selectedCharacterId", character.getId());
        userRepository.saveAndFlush(user);

        Cookie sessionCookie = login("profile4");
        CsrfTokenContext csrfToken = getCsrfToken(mockMvc, objectMapper);
        UpdateMyProfileRequest request = new UpdateMyProfileRequest(null);

        mockMvc.perform(patch("/api/users/me")
                        .header(csrfToken.headerName(), csrfToken.token())
                        .cookie(sessionCookie, csrfToken.cookie())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value("프로필 수정이 완료되었습니다."))
                .andExpect(jsonPath("$.data.userId").value(user.getId()))
                .andExpect(jsonPath("$.data.nickname").value("profile4"))
                .andExpect(jsonPath("$.data.selectedCharacter").doesNotExist());

        mockMvc.perform(get("/api/users/me")
                .cookie(sessionCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.nickname").value("profile4"))
                .andExpect(jsonPath("$.data.selectedCharacter").doesNotExist())
                .andExpect(jsonPath("$.data.passwordHash").doesNotExist());
    }

    @Test
    void updateMyProfileUpdatesSelectedCharacter() throws Exception {
        signup("profile5");
        Character character = activeCharacter();
        Cookie sessionCookie = login("profile5");
        CsrfTokenContext csrfToken = getCsrfToken(mockMvc, objectMapper);
        UpdateMyProfileRequest request = new UpdateMyProfileRequest(character.getId());

        mockMvc.perform(patch("/api/users/me")
                        .header(csrfToken.headerName(), csrfToken.token())
                        .cookie(sessionCookie, csrfToken.cookie())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.data.nickname").value("profile5"))
                .andExpect(jsonPath("$.data.selectedCharacter.characterId").value(character.getId()))
                .andExpect(jsonPath("$.data.selectedCharacter.name").value(character.getName()))
                .andExpect(jsonPath("$.data.selectedCharacter.imageUrl").value(character.getImageUrl()));
    }

    @Test
    void updateMyProfileReturnsNotFoundWhenSelectedCharacterIsInvalid() throws Exception {
        Cookie sessionCookie = signupAndLogin("profile6");
        CsrfTokenContext csrfToken = getCsrfToken(mockMvc, objectMapper);
        UpdateMyProfileRequest request = new UpdateMyProfileRequest(999999L);

        mockMvc.perform(patch("/api/users/me")
                        .header(csrfToken.headerName(), csrfToken.token())
                        .cookie(sessionCookie, csrfToken.cookie())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("대상을 찾을 수 없습니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void updateMyProfileReturnsBadRequestWhenJsonIsMalformed() throws Exception {
        Cookie sessionCookie = signupAndLogin("profile7");
        CsrfTokenContext csrfToken = getCsrfToken(mockMvc, objectMapper);

        mockMvc.perform(patch("/api/users/me")
                        .header(csrfToken.headerName(), csrfToken.token())
                        .cookie(sessionCookie, csrfToken.cookie())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "selectedCharacterId":
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("잘못된 요청입니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    private Cookie signupAndLogin(String nickname) throws Exception {
        signup(nickname);
        return login(nickname);
    }

    private Character activeCharacter() {
        return characterRepository.findAll().stream()
                .filter(Character::isActive)
                .findFirst()
                .orElseThrow();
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
}
