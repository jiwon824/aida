package com.ssafy.aida.domain.mnist.controller;

import static com.ssafy.aida.support.CsrfTestHelper.getCsrfToken;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.aida.domain.auth.dto.LoginRequest;
import com.ssafy.aida.domain.auth.dto.SignupRequest;
import com.ssafy.aida.domain.character.entity.Character;
import com.ssafy.aida.domain.character.repository.CharacterRepository;
import com.ssafy.aida.domain.mnist.dto.DeleteMnistImageResponse;
import com.ssafy.aida.domain.mnist.dto.GetMnistImageListResponse;
import com.ssafy.aida.domain.mnist.dto.SaveMnistImageResponse;
import com.ssafy.aida.domain.mnist.service.MnistImageService;
import com.ssafy.aida.support.CsrfTestHelper.CsrfTokenContext;
import jakarta.servlet.http.Cookie;
import java.time.LocalDateTime;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
class MnistImageSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private CharacterRepository characterRepository;

    @MockBean
    private MnistImageService mnistImageService;

    @Test
    void getImagesReturnsUnauthorizedWithoutSession() throws Exception {
        mockMvc.perform(get("/api/mnist/images"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message").value("인증이 필요합니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void getImagesReturnsOkWithSessionWithoutCsrf() throws Exception {
        Cookie sessionCookie = signupAndLogin("unused", "mnimg00");

        given(mnistImageService.getImages(anyLong(), eq(null), eq(null), eq(null)))
                .willReturn(new GetMnistImageListResponse(java.util.List.of(), 0, 50, false));

        mockMvc.perform(get("/api/mnist/images")
                        .cookie(sessionCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.data.items").isArray())
                .andExpect(jsonPath("$.data.page").value(0))
                .andExpect(jsonPath("$.data.size").value(50))
                .andExpect(jsonPath("$.data.hasNext").value(false));
    }

    @Test
    void saveImageReturnsUnauthorizedWithoutSession() throws Exception {
        CsrfTokenContext csrfToken = getCsrfToken(mockMvc, objectMapper);
        MockMultipartFile image = new MockMultipartFile("image", "digit.png", "image/png", "png".getBytes());

        mockMvc.perform(multipart("/api/mnist/images")
                        .file(image)
                        .param("label", "7")
                        .header(csrfToken.headerName(), csrfToken.token())
                        .cookie(csrfToken.cookie()))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message").value("인증이 필요합니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void saveImageReturnsForbiddenWithoutCsrfToken() throws Exception {
        Cookie sessionCookie = signupAndLogin("unused", "mnimg01");
        MockMultipartFile image = new MockMultipartFile("image", "digit.png", "image/png", "png".getBytes());

        mockMvc.perform(multipart("/api/mnist/images")
                        .file(image)
                        .param("label", "7")
                        .cookie(sessionCookie))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.message").value("접근 권한이 없습니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void saveImageReturnsCreatedWithSessionAndCsrf() throws Exception {
        Cookie sessionCookie = signupAndLogin("unused", "mnimg02");
        CsrfTokenContext csrfToken = getCsrfToken(mockMvc, objectMapper);
        MockMultipartFile image = new MockMultipartFile("image", "digit.png", "image/png", "png".getBytes());

        given(mnistImageService.save(anyLong(), any(), eq(7))).willReturn(new SaveMnistImageResponse(
                11L,
                7,
                "COMPLETED",
                LocalDateTime.of(2026, 4, 25, 17, 32, 0)
        ));

        mockMvc.perform(multipart("/api/mnist/images")
                        .file(image)
                        .param("label", "7")
                        .header(csrfToken.headerName(), csrfToken.token())
                        .cookie(sessionCookie, csrfToken.cookie()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value(201))
                .andExpect(jsonPath("$.data.imageId").value(11))
                .andExpect(jsonPath("$.data.label").value(7))
                .andExpect(jsonPath("$.data.uploadStatus").value("COMPLETED"));
    }

    @Test
    void deleteImageReturnsUnauthorizedWithoutSession() throws Exception {
        CsrfTokenContext csrfToken = getCsrfToken(mockMvc, objectMapper);

        mockMvc.perform(delete("/api/mnist/images/11")
                        .header(csrfToken.headerName(), csrfToken.token())
                        .cookie(csrfToken.cookie()))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message").value("인증이 필요합니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void deleteImageReturnsForbiddenWithoutCsrfToken() throws Exception {
        Cookie sessionCookie = signupAndLogin("unused", "mnimg03");

        mockMvc.perform(delete("/api/mnist/images/11")
                        .cookie(sessionCookie))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.message").value("접근 권한이 없습니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void deleteImageReturnsOkWithSessionAndCsrf() throws Exception {
        Cookie sessionCookie = signupAndLogin("unused", "mnimg04");
        CsrfTokenContext csrfToken = getCsrfToken(mockMvc, objectMapper);

        given(mnistImageService.delete(anyLong(), eq(11L)))
                .willReturn(new DeleteMnistImageResponse(11L, true));

        mockMvc.perform(delete("/api/mnist/images/11")
                        .header(csrfToken.headerName(), csrfToken.token())
                        .cookie(sessionCookie, csrfToken.cookie()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.data.imageId").value(11))
                .andExpect(jsonPath("$.data.deleted").value(true));
    }

    private Cookie signupAndLogin(String ignoredLoginId, String nickname) throws Exception {
        signup(nickname);
        return login(nickname);
    }

    private void signup(String nickname) throws Exception {
        CsrfTokenContext csrfToken = getCsrfToken(mockMvc, objectMapper);
        SignupRequest request = new SignupRequest(nickname, "1234", "1234", activeCharacter().getId());

        mockMvc.perform(post("/api/auth/signup")
                        .header(csrfToken.headerName(), csrfToken.token())
                        .cookie(csrfToken.cookie())
                        .contentType(org.springframework.http.MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated());
    }

    private Cookie login(String nickname) throws Exception {
        CsrfTokenContext csrfToken = getCsrfToken(mockMvc, objectMapper);
        LoginRequest request = new LoginRequest(nickname, "1234");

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

    private Character activeCharacter() {
        return characterRepository.findAll().stream()
                .filter(Character::isActive)
                .findFirst()
                .orElseThrow();
    }
}
