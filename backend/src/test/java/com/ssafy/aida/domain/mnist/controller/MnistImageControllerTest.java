package com.ssafy.aida.domain.mnist.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.ssafy.aida.domain.mnist.dto.SaveMnistImageResponse;
import com.ssafy.aida.domain.mnist.service.MnistImageService;
import com.ssafy.aida.global.exception.BusinessException;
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
import org.springframework.http.HttpStatus;
import org.springframework.http.converter.json.Jackson2ObjectMapperBuilder;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.security.web.method.annotation.AuthenticationPrincipalArgumentResolver;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

@ExtendWith(MockitoExtension.class)
class MnistImageControllerTest {

    @Mock
    private MnistImageService mnistImageService;

    private MockMvc mockMvc;
    private String saveSuccessMessage;
    private String badRequestMessage;

    @BeforeEach
    void setUp() {
        ObjectMapper objectMapper = Jackson2ObjectMapperBuilder.json().build();
        objectMapper.disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);

        MnistImageController controller = new MnistImageController(mnistImageService);
        GlobalExceptionHandler globalExceptionHandler = new GlobalExceptionHandler();

        saveSuccessMessage = (String) ReflectionTestUtils.getField(controller, "SAVE_SUCCESS_MESSAGE");
        badRequestMessage = (String) ReflectionTestUtils.getField(globalExceptionHandler, "BAD_REQUEST_MESSAGE");

        mockMvc = MockMvcBuilders
                .standaloneSetup(controller)
                .setControllerAdvice(globalExceptionHandler)
                .setCustomArgumentResolvers(new AuthenticationPrincipalArgumentResolver())
                .setMessageConverters(new MappingJackson2HttpMessageConverter(objectMapper))
                .build();
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void saveImageReturnsCreatedWhenRequestIsValid() throws Exception {
        setAuthenticatedUser(2L);
        MockMultipartFile image = new MockMultipartFile("image", "digit.png", "image/png", "png".getBytes());
        SaveMnistImageResponse response = new SaveMnistImageResponse(
                1L,
                7,
                "COMPLETED",
                LocalDateTime.of(2026, 4, 25, 17, 32, 0)
        );

        given(mnistImageService.save(2L, image, 7)).willReturn(response);

        mockMvc.perform(multipart("/api/mnist/images")
                        .file(image)
                        .param("label", "7"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value(201))
                .andExpect(jsonPath("$.message").value(saveSuccessMessage))
                .andExpect(jsonPath("$.data.imageId").value(1))
                .andExpect(jsonPath("$.data.label").value(7))
                .andExpect(jsonPath("$.data.uploadStatus").value("COMPLETED"))
                .andExpect(jsonPath("$.data.createdAt").value("2026-04-25T17:32:00"));

        verify(mnistImageService).save(2L, image, 7);
    }

    @Test
    void saveImageReturnsBadRequestWhenImagePartIsMissing() throws Exception {
        setAuthenticatedUser(2L);

        mockMvc.perform(multipart("/api/mnist/images")
                        .param("label", "7"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value(badRequestMessage))
                .andExpect(jsonPath("$.data").doesNotExist());

        verify(mnistImageService, never()).save(any(), any(), any());
    }

    @Test
    void saveImageReturnsBadRequestWhenLabelParameterIsMissing() throws Exception {
        setAuthenticatedUser(2L);
        MockMultipartFile image = new MockMultipartFile("image", "digit.png", "image/png", "png".getBytes());

        mockMvc.perform(multipart("/api/mnist/images")
                        .file(image))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value(badRequestMessage))
                .andExpect(jsonPath("$.data").doesNotExist());

        verify(mnistImageService, never()).save(any(), any(), any());
    }

    @Test
    void saveImageReturnsInternalServerErrorWhenStorageUploadFails() throws Exception {
        setAuthenticatedUser(2L);
        MockMultipartFile image = new MockMultipartFile("image", "digit.png", "image/png", "png".getBytes());

        given(mnistImageService.save(2L, image, 7))
                .willThrow(new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR, "서버 오류가 발생했습니다."));

        mockMvc.perform(multipart("/api/mnist/images")
                        .file(image)
                        .param("label", "7"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.status").value(500))
                .andExpect(jsonPath("$.message").value("서버 오류가 발생했습니다."))
                .andExpect(jsonPath("$.data").doesNotExist());

        verify(mnistImageService).save(2L, image, 7);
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
}
