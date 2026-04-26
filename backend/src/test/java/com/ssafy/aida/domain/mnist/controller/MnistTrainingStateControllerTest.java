package com.ssafy.aida.domain.mnist.controller;

import static org.hamcrest.Matchers.nullValue;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.ssafy.aida.domain.mnist.dto.GetMnistTrainingStateResponse;
import com.ssafy.aida.domain.mnist.service.MnistTrainingStateService;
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
import org.springframework.http.converter.json.Jackson2ObjectMapperBuilder;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.method.annotation.AuthenticationPrincipalArgumentResolver;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

@ExtendWith(MockitoExtension.class)
class MnistTrainingStateControllerTest {

    @Mock
    private MnistTrainingStateService mnistTrainingStateService;

    private MockMvc mockMvc;
    private String getSuccessMessage;

    @BeforeEach
    void setUp() {
        ObjectMapper objectMapper = Jackson2ObjectMapperBuilder.json().build();
        objectMapper.disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);

        MnistTrainingStateController controller = new MnistTrainingStateController(mnistTrainingStateService);
        GlobalExceptionHandler globalExceptionHandler = new GlobalExceptionHandler();

        getSuccessMessage = (String) ReflectionTestUtils.getField(controller, "GET_SUCCESS_MESSAGE");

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
    void getTrainingStateReturnsTrainedDataWhenWeightsExist() throws Exception {
        setAuthenticatedUser(1L);
        GetMnistTrainingStateResponse response = GetMnistTrainingStateResponse.trained(
                12L,
                BigDecimal.valueOf(0.91),
                LocalDateTime.of(2026, 4, 26, 13, 20, 0)
        );

        given(mnistTrainingStateService.getTrainingState(1L)).willReturn(response);

        mockMvc.perform(get("/api/mnist/training-state"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value(getSuccessMessage))
                .andExpect(jsonPath("$.data.trained").value(true))
                .andExpect(jsonPath("$.data.imageCount").value(12))
                .andExpect(jsonPath("$.data.bestAccuracy").value(0.91))
                .andExpect(jsonPath("$.data.lastTrainedAt").value("2026-04-26T13:20:00"));

        verify(mnistTrainingStateService).getTrainingState(1L);
    }

    @Test
    void getTrainingStateReturnsUntrainedDataWhenWeightsDoNotExist() throws Exception {
        setAuthenticatedUser(1L);
        GetMnistTrainingStateResponse response = GetMnistTrainingStateResponse.untrained(3L);

        given(mnistTrainingStateService.getTrainingState(1L)).willReturn(response);

        mockMvc.perform(get("/api/mnist/training-state"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value(getSuccessMessage))
                .andExpect(jsonPath("$.data.trained").value(false))
                .andExpect(jsonPath("$.data.imageCount").value(3))
                .andExpect(jsonPath("$.data.bestAccuracy").value(nullValue()))
                .andExpect(jsonPath("$.data.lastTrainedAt").value(nullValue()));

        verify(mnistTrainingStateService).getTrainingState(1L);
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
