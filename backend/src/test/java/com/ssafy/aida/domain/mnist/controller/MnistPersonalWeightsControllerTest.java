package com.ssafy.aida.domain.mnist.controller;

import static org.hamcrest.Matchers.nullValue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.ssafy.aida.domain.mnist.dto.GetMnistPersonalWeightsResponse;
import com.ssafy.aida.domain.mnist.dto.SaveMnistPersonalWeightsRequest;
import com.ssafy.aida.domain.mnist.entity.MnistPersonalWeights;
import com.ssafy.aida.domain.mnist.service.MnistPersonalWeightsService;
import com.ssafy.aida.global.exception.BusinessException;
import com.ssafy.aida.global.exception.ErrorCode;
import com.ssafy.aida.global.exception.GlobalExceptionHandler;
import com.ssafy.aida.global.security.AuthenticatedUserPrincipal;
import java.math.BigDecimal;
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
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.http.converter.json.Jackson2ObjectMapperBuilder;

@ExtendWith(MockitoExtension.class)
class MnistPersonalWeightsControllerTest {

    @Mock
    private MnistPersonalWeightsService mnistPersonalWeightsService;

    private MockMvc mockMvc;
    private ObjectMapper objectMapper;
    private String getSuccessMessage;
    private String saveSuccessMessage;
    private String badRequestMessage;

    @BeforeEach
    void setUp() {
        objectMapper = Jackson2ObjectMapperBuilder.json().build();
        objectMapper.disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
        MnistPersonalWeightsController controller = new MnistPersonalWeightsController(mnistPersonalWeightsService);
        GlobalExceptionHandler globalExceptionHandler = new GlobalExceptionHandler();

        getSuccessMessage = (String) ReflectionTestUtils.getField(controller, "GET_SUCCESS_MESSAGE");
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
    void getPersonalWeightsReturnsStoredDataWhenWeightsExist() throws Exception {
        setAuthenticatedUser(1L);
        LocalDateTime updatedAt = LocalDateTime.of(2026, 4, 25, 14, 30, 0);
        GetMnistPersonalWeightsResponse response = GetMnistPersonalWeightsResponse.of(
                "{\"dense_2\":{\"weights\":[0.1,0.2],\"biases\":[0.3]}}",
                BigDecimal.valueOf(0.91),
                updatedAt
        );

        given(mnistPersonalWeightsService.getPersonalWeights(1L)).willReturn(response);

        mockMvc.perform(get("/api/mnist/personal-weights"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value(getSuccessMessage))
                .andExpect(jsonPath("$.data.exists").value(true))
                .andExpect(jsonPath("$.data.weightsJson").value(response.weightsJson()))
                .andExpect(jsonPath("$.data.bestAccuracy").value(0.91))
                .andExpect(jsonPath("$.data.updatedAt").value("2026-04-25T14:30:00"));

        verify(mnistPersonalWeightsService).getPersonalWeights(1L);
    }

    @Test
    void getPersonalWeightsReturnsEmptyDataWhenWeightsDoNotExist() throws Exception {
        setAuthenticatedUser(1L);

        given(mnistPersonalWeightsService.getPersonalWeights(1L))
                .willReturn(GetMnistPersonalWeightsResponse.empty());

        mockMvc.perform(get("/api/mnist/personal-weights"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value(getSuccessMessage))
                .andExpect(jsonPath("$.data.exists").value(false))
                .andExpect(jsonPath("$.data.weightsJson").value(nullValue()))
                .andExpect(jsonPath("$.data.bestAccuracy").value(nullValue()))
                .andExpect(jsonPath("$.data.updatedAt").value(nullValue()));

        verify(mnistPersonalWeightsService).getPersonalWeights(1L);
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

    @Test
    void savePersonalWeightsReturnsPayloadTooLargeWhenWeightsJsonExceedsLimit() throws Exception {
        setAuthenticatedUser(1L);
        SaveMnistPersonalWeightsRequest request = new SaveMnistPersonalWeightsRequest(
                "too-large",
                BigDecimal.valueOf(0.91)
        );

        given(mnistPersonalWeightsService.saveOrUpdate(1L, request.weightsJson(), request.bestAccuracy()))
                .willThrow(new BusinessException(ErrorCode.MNIST_PERSONAL_WEIGHTS_PAYLOAD_TOO_LARGE));

        mockMvc.perform(post("/api/mnist/personal-weights")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isPayloadTooLarge())
                .andExpect(jsonPath("$.status").value(413))
                .andExpect(jsonPath("$.message").value("MNIST 개인 가중치 요청 본문이 허용 크기를 초과했습니다."))
                .andExpect(jsonPath("$.data").doesNotExist());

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
