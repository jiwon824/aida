package com.ssafy.aida.domain.auth;

import static com.ssafy.aida.support.CsrfTestHelper.getCsrfToken;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.aida.domain.auth.dto.SignupRequest;
import com.ssafy.aida.domain.character.entity.Character;
import com.ssafy.aida.domain.character.repository.CharacterRepository;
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

    @Autowired
    private CharacterRepository characterRepository;

    @Test
    void signupIsAccessibleWithoutAuthenticationWhenCsrfTokenExists() throws Exception {
        CsrfTokenContext csrfToken = getCsrfToken(mockMvc, objectMapper);
        Character character = activeCharacter();
        SignupRequest request = new SignupRequest("signup2", "1234", "1234", character.getId());

        mockMvc.perform(post("/api/auth/signup")
                        .header(csrfToken.headerName(), csrfToken.token())
                        .cookie(csrfToken.cookie())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value(201))
                .andExpect(jsonPath("$.message").value("회원가입이 완료되었습니다."))
                .andExpect(jsonPath("$.data.loginId").doesNotExist())
                .andExpect(jsonPath("$.data.nickname").value("signup2"))
                .andExpect(jsonPath("$.data.selectedCharacter.characterId").value(character.getId()))
                .andExpect(jsonPath("$.data.selectedCharacter.name").value(character.getName()))
                .andExpect(jsonPath("$.data.selectedCharacter.imageUrl").value(character.getImageUrl()));
    }

    @Test
    void nicknameAvailabilityIsAccessibleBeforeSignupWithoutAuthentication() throws Exception {
        mockMvc.perform(get("/api/auth/nickname/available")
                        .param("nickname", "newuser"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.data.nickname").value("newuser"))
                .andExpect(jsonPath("$.data.available").value(true));
    }

    @Test
    void nicknameAvailabilityReturnsUnavailableForExistingNickname() throws Exception {
        SignupRequest request = new SignupRequest(
                "dupcheck",
                "1234",
                "1234",
                activeCharacter().getId()
        );

        performSignup(request)
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/auth/nickname/available")
                        .param("nickname", "dupcheck"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.data.nickname").value("dupcheck"))
                .andExpect(jsonPath("$.data.available").value(false));
    }

    @Test
    void signupRejectsDuplicateNickname() throws Exception {
        SignupRequest firstRequest = new SignupRequest(
                "dupuser1",
                "1234",
                "1234",
                activeCharacter().getId()
        );
        SignupRequest duplicateRequest = new SignupRequest(
                "dupuser1",
                "1234",
                "1234",
                activeCharacter().getId()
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
        SignupRequest request = new SignupRequest("", "1234", "1234", activeCharacter().getId());

        performSignup(request)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void signupRejectsPasswordConfirmMismatchAsBadRequest() throws Exception {
        SignupRequest request = new SignupRequest("badconfirm", "1234", "4321", activeCharacter().getId());

        performSignup(request)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void signupRejectsMissingSelectedCharacterId() throws Exception {
        CsrfTokenContext csrfToken = getCsrfToken(mockMvc, objectMapper);

        mockMvc.perform(post("/api/auth/signup")
                        .header(csrfToken.headerName(), csrfToken.token())
                        .cookie(csrfToken.cookie())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nickname": "misschar",
                                  "password": "1234",
                                  "passwordConfirm": "1234"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void signupRejectsMissingOrInactiveSelectedCharacter() throws Exception {
        SignupRequest request = new SignupRequest("misschar", "1234", "1234", 999999L);

        performSignup(request)
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("대상을 찾을 수 없습니다."))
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

    private Character activeCharacter() {
        return characterRepository.findAll().stream()
                .filter(Character::isActive)
                .findFirst()
                .orElseThrow();
    }
}
