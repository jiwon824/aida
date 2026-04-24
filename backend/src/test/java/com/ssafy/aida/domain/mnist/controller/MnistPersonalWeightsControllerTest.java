package com.ssafy.aida.domain.mnist.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.aida.domain.mnist.dto.SaveMnistPersonalWeightsRequest;
import com.ssafy.aida.domain.mnist.entity.MnistPersonalWeights;
import com.ssafy.aida.domain.mnist.service.MnistPersonalWeightsService;
import com.ssafy.aida.global.exception.GlobalExceptionHandler;
import com.ssafy.aida.global.security.AuthenticatedUserPrincipal;
import java.math.BigDecimal;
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
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

@ExtendWith(MockitoExtension.class)
class MnistPersonalWeightsControllerTest {

    @Mock
    private MnistPersonalWeightsService mnistPersonalWeightsService;

    private MockMvc mockMvc;
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper();
        mockMvc = MockMvcBuilders
                .standaloneSetup(new MnistPersonalWeightsController(mnistPersonalWeightsService))
                .setControllerAdvice(new GlobalExceptionHandler())
                .setCustomArgumentResolvers(new AuthenticationPrincipalArgumentResolver())
                .build();
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void savePersonalWeightsReturnsOkWhenBestAccuracyIsNull() throws Exception {
        setAuthenticatedUser(1L);
        SaveMnistPersonalWeightsRequest request = new SaveMnistPersonalWeightsRequest(
                "{\"dense_2\":{\"weights\":[0.1,0.2],\"biases\":[0.3]}}",
                null
        );
        MnistPersonalWeights saved = new MnistPersonalWeights(1L, request.weightsJson(), null);
        ReflectionTestUtils.setField(saved, "id", 1L);

        given(mnistPersonalWeightsService.saveOrUpdate(1L, request.weightsJson(), null))
                .willReturn(saved);

        mockMvc.perform(post("/api/mnist/personal-weights")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value("개인 MNIST 가중치 저장이 완료되었습니다."))
                .andExpect(jsonPath("$.data.personalWeightsId").value(1));

        verify(mnistPersonalWeightsService).saveOrUpdate(1L, request.weightsJson(), null);
    }

    @Test
    void savePersonalWeightsReturnsBadRequestWhenWeightsJsonIsBlank() throws Exception {
        setAuthenticatedUser(1L);
        SaveMnistPersonalWeightsRequest request = new SaveMnistPersonalWeightsRequest(
                "   ",
                BigDecimal.valueOf(0.91)
        );

        mockMvc.perform(post("/api/mnist/personal-weights")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("잘못된 요청입니다."))
                .andExpect(jsonPath("$.data").doesNotExist());

        verify(mnistPersonalWeightsService, never()).saveOrUpdate(any(), any(), any());
    }

    @Test
    void savePersonalWeightsReturnsBadRequestWhenWeightsJsonIsNull() throws Exception {
        setAuthenticatedUser(1L);

        mockMvc.perform(post("/api/mnist/personal-weights")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "weightsJson": null,
                                  "bestAccuracy": 0.91
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("잘못된 요청입니다."))
                .andExpect(jsonPath("$.data").doesNotExist());

        verify(mnistPersonalWeightsService, never()).saveOrUpdate(any(), any(), any());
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
