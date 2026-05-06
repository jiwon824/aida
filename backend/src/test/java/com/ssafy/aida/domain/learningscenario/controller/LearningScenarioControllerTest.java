package com.ssafy.aida.domain.learningscenario.controller;

import static org.hamcrest.Matchers.nullValue;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.ssafy.aida.domain.learningscenario.dto.GetLearningScenarioProgressResponse;
import com.ssafy.aida.domain.learningscenario.dto.LearningScenarioProgressItemResponse;
import com.ssafy.aida.domain.learningscenario.dto.SaveLearningScenarioCompletionResponse;
import com.ssafy.aida.domain.learningscenario.service.LearningScenarioService;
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
class LearningScenarioControllerTest {

    @Mock
    private LearningScenarioService learningScenarioService;

    private MockMvc mockMvc;
    private String getProgressSuccessMessage;
    private String completeSuccessMessage;

    @BeforeEach
    void setUp() {
        ObjectMapper objectMapper = Jackson2ObjectMapperBuilder.json().build();
        objectMapper.disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);

        LearningScenarioController controller = new LearningScenarioController(learningScenarioService);

        getProgressSuccessMessage = (String) ReflectionTestUtils.getField(controller, "GET_PROGRESS_SUCCESS_MESSAGE");
        completeSuccessMessage = (String) ReflectionTestUtils.getField(controller, "COMPLETE_SUCCESS_MESSAGE");

        mockMvc = MockMvcBuilders
                .standaloneSetup(controller)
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
    void getProgressReturnsScenarioProgress() throws Exception {
        setAuthenticatedUser(1L);

        GetLearningScenarioProgressResponse response = new GetLearningScenarioProgressResponse(
                3,
                1,
                "MNIST",
                List.of(
                        new LearningScenarioProgressItemResponse(
                                "PET",
                                true,
                                LocalDateTime.of(2026, 4, 30, 10, 30, 0)
                        ),
                        new LearningScenarioProgressItemResponse("MNIST", false, null),
                        new LearningScenarioProgressItemResponse("RAG", false, null)
                )
        );

        given(learningScenarioService.getProgress(1L)).willReturn(response);

        mockMvc.perform(get("/api/learning-scenarios/progress"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value(getProgressSuccessMessage))
                .andExpect(jsonPath("$.data.totalCount").value(3))
                .andExpect(jsonPath("$.data.completedCount").value(1))
                .andExpect(jsonPath("$.data.nextScenarioCode").value("MNIST"))
                .andExpect(jsonPath("$.data.scenarios[0].scenarioCode").value("PET"))
                .andExpect(jsonPath("$.data.scenarios[0].completed").value(true))
                .andExpect(jsonPath("$.data.scenarios[0].completedAt").value("2026-04-30T10:30:00"))
                .andExpect(jsonPath("$.data.scenarios[1].scenarioCode").value("MNIST"))
                .andExpect(jsonPath("$.data.scenarios[1].completed").value(false))
                .andExpect(jsonPath("$.data.scenarios[1].completedAt").value(nullValue()));

        verify(learningScenarioService).getProgress(1L);
    }

    @Test
    void completeReturnsCompletedScenario() throws Exception {
        setAuthenticatedUser(1L);

        SaveLearningScenarioCompletionResponse response = new SaveLearningScenarioCompletionResponse(
                "RAG",
                true,
                LocalDateTime.of(2026, 4, 30, 11, 0, 0)
        );

        given(learningScenarioService.complete(1L, "RAG")).willReturn(response);

        mockMvc.perform(post("/api/learning-scenarios/RAG/complete"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value(completeSuccessMessage))
                .andExpect(jsonPath("$.data.scenarioCode").value("RAG"))
                .andExpect(jsonPath("$.data.completed").value(true))
                .andExpect(jsonPath("$.data.completedAt").value("2026-04-30T11:00:00"));

        verify(learningScenarioService).complete(1L, "RAG");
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
