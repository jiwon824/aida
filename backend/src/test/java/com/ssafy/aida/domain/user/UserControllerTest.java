package com.ssafy.aida.domain.user;

import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.ssafy.aida.domain.user.controller.UserController;
import com.ssafy.aida.domain.user.dto.MyProfileResponse;
import com.ssafy.aida.domain.user.dto.SelectedCharacterResponse;
import com.ssafy.aida.domain.user.dto.UpdateMyProfileRequest;
import com.ssafy.aida.domain.user.dto.UpdateMyProfileResponse;
import com.ssafy.aida.domain.user.service.UserService;
import com.ssafy.aida.global.exception.GlobalExceptionHandler;
import com.ssafy.aida.global.security.AuthenticatedUserPrincipal;
import java.time.LocalDateTime;
import java.util.List;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.method.annotation.AuthenticationPrincipalArgumentResolver;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.http.converter.json.Jackson2ObjectMapperBuilder;

@ExtendWith(MockitoExtension.class)
class UserControllerTest {

    @Mock
    private UserService userService;

    private ObjectMapper objectMapper;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        objectMapper = Jackson2ObjectMapperBuilder.json().build();
        objectMapper.disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);

        mockMvc = MockMvcBuilders
                .standaloneSetup(new UserController(userService))
                .setControllerAdvice(new GlobalExceptionHandler())
                .setCustomArgumentResolvers(new AuthenticationPrincipalArgumentResolver())
                .setMessageConverters(new MappingJackson2HttpMessageConverter(objectMapper))
                .build();
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void getMyProfileReturnsWrappedProfileResponse() throws Exception {
        setAuthenticatedUser(1L);
        MyProfileResponse response = new MyProfileResponse(
                1L,
                "ssafy01",
                "yeaji",
                SelectedCharacterResponse.from(2L, "rabbit", "/images/characters/rabbit.png"),
                LocalDateTime.of(2026, 4, 23, 9, 0)
        );
        given(userService.getMyProfile(1L)).willReturn(response);

        mockMvc.perform(get("/api/users/me"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value("프로필 조회가 완료되었습니다."))
                .andExpect(jsonPath("$.data.userId").value(1))
                .andExpect(jsonPath("$.data.loginId").value("ssafy01"))
                .andExpect(jsonPath("$.data.nickname").value("yeaji"))
                .andExpect(jsonPath("$.data.selectedCharacter.characterId").value(2))
                .andExpect(jsonPath("$.data.selectedCharacter.name").value("rabbit"))
                .andExpect(jsonPath("$.data.selectedCharacter.imageUrl").value("/images/characters/rabbit.png"))
                .andExpect(jsonPath("$.data.createdAt").value("2026-04-23T09:00:00"));

        verify(userService).getMyProfile(1L);
    }

    @Test
    void updateMyProfileReturnsWrappedUpdatedProfileResponse() throws Exception {
        setAuthenticatedUser(1L);
        UpdateMyProfileRequest request = new UpdateMyProfileRequest("updated-nickname", null);
        UpdateMyProfileResponse response = UpdateMyProfileResponse.from(
                user(1L, "updated-nickname")
        );
        given(userService.updateMyProfile(1L, request)).willReturn(response);

        mockMvc.perform(patch("/api/users/me")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value("프로필 수정이 완료되었습니다."))
                .andExpect(jsonPath("$.data.userId").value(1))
                .andExpect(jsonPath("$.data.nickname").value("updated-nickname"))
                .andExpect(jsonPath("$.data.selectedCharacter").doesNotExist());

        verify(userService).updateMyProfile(1L, request);
    }

    private void setAuthenticatedUser(Long userId) {
        AuthenticatedUserPrincipal principal = new AuthenticatedUserPrincipal(userId);
        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                principal,
                null,
                List.of(new SimpleGrantedAuthority("ROLE_USER"))
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);
    }

    private com.ssafy.aida.domain.user.entity.User user(Long id, String nickname) {
        com.ssafy.aida.domain.user.entity.User user =
                new com.ssafy.aida.domain.user.entity.User("ssafy01", nickname, "encoded-password");
        org.springframework.test.util.ReflectionTestUtils.setField(user, "id", id);
        return user;
    }
}
