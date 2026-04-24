package com.ssafy.aida.domain.mnist.controller;

import static org.mockito.ArgumentMatchers.any;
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
    private String saveSuccessMessage;
    private String badRequestMessage;

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper();
        MnistPersonalWeightsController controller = new MnistPersonalWeightsController(mnistPersonalWeightsService);
        GlobalExceptionHandler globalExceptionHandler = new GlobalExceptionHandler();

        saveSuccessMessage = (String) ReflectionTestUtils.getField(controller, "SAVE_SUCCESS_MESSAGE");
        badRequestMessage = (String) ReflectionTestUtils.getField(globalExceptionHandler, "BAD_REQUEST_MESSAGE");

        mockMvc = MockMvcBuilders
                .standaloneSetup(controller)
                .setControllerAdvice(globalExceptionHandler)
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
                .andExpect(jsonPath("$.message").value(saveSuccessMessage))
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
                .andExpect(jsonPath("$.message").value(badRequestMessage))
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
                .andExpect(jsonPath("$.message").value(badRequestMessage))
                .andExpect(jsonPath("$.data").doesNotExist());

        verify(mnistPersonalWeightsService, never()).saveOrUpdate(any(), any(), any());
    }

    @Test
    void savePersonalWeightsReturnsBadRequestWhenRequestBodyIsMalformedJson() throws Exception {
        setAuthenticatedUser(1L);

        mockMvc.perform(post("/api/mnist/personal-weights")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "weightsJson": "broken",
                                  "bestAccuracy":
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value(badRequestMessage))
                .andExpect(jsonPath("$.data").doesNotExist());

        verify(mnistPersonalWeightsService, never()).saveOrUpdate(any(), any(), any());
    }

    @Test
    void savePersonalWeightsAcceptsPlainStringWeightsJsonWithoutParsingInnerJson() throws Exception {
        setAuthenticatedUser(1L);
        SaveMnistPersonalWeightsRequest request = new SaveMnistPersonalWeightsRequest(
                "broken",
                BigDecimal.valueOf(0.91)
        );
        MnistPersonalWeights saved = new MnistPersonalWeights(1L, request.weightsJson(), request.bestAccuracy());
        ReflectionTestUtils.setField(saved, "id", 7L);

        given(mnistPersonalWeightsService.saveOrUpdate(1L, request.weightsJson(), request.bestAccuracy()))
                .willReturn(saved);

        mockMvc.perform(post("/api/mnist/personal-weights")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.data.personalWeightsId").value(7));

        verify(mnistPersonalWeightsService).saveOrUpdate(1L, request.weightsJson(), request.bestAccuracy());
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
