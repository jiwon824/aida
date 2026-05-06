package com.ssafy.aida.domain.rag.controller;

import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.aida.domain.rag.dto.AnswerMode;
import com.ssafy.aida.domain.rag.dto.GenerateRagAnswerRequest;
import com.ssafy.aida.domain.rag.dto.GenerateRagAnswerResponse;
import com.ssafy.aida.domain.rag.dto.RagInputCardDto;
import com.ssafy.aida.domain.rag.dto.RagInputCardItem;
import com.ssafy.aida.domain.rag.dto.RagRetrievedSource;
import com.ssafy.aida.domain.rag.service.RagAnswerService;
import com.ssafy.aida.global.exception.GlobalExceptionHandler;
import com.ssafy.aida.global.security.AuthenticatedUserPrincipal;
import java.util.List;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.http.converter.json.Jackson2ObjectMapperBuilder;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.method.annotation.AuthenticationPrincipalArgumentResolver;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

@ExtendWith(MockitoExtension.class)
class RagAnswerControllerTest {

    @Mock
    private RagAnswerService ragAnswerService;

    private ObjectMapper objectMapper;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        objectMapper = Jackson2ObjectMapperBuilder.json().build();
        mockMvc = MockMvcBuilders
                .standaloneSetup(new RagAnswerController(ragAnswerService))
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
    void generateAnswerReturnsResidentCardContractForWithUserCard() throws Exception {
        setAuthenticatedUser(1L);
        GenerateRagAnswerRequest request = new GenerateRagAnswerRequest(
                "내가 좋아하는 음식이 뭐야?",
                AnswerMode.WITH_USER_CARD
        );
        given(ragAnswerService.generateAnswer(1L, request)).willReturn(new GenerateRagAnswerResponse(
                AnswerMode.WITH_USER_CARD,
                "주민등록 책에서 찾았어요.",
                List.of(),
                residentCard(),
                List.of(
                        new RagRetrievedSource("user-pref-1-favorite-food", "nickname", "닉네임", "aida"),
                        new RagRetrievedSource("user-pref-1-favorite-food", "favoriteColor", "좋아하는 색", "노란색"),
                        new RagRetrievedSource("user-pref-1-favorite-food", "favoriteFood", "좋아하는 음식", "오므라이스")
                ),
                true,
                List.of("aida", "오므라이스")
        ));

        mockMvc.perform(post("/api/rag/answer")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.candidateCards").isEmpty())
                .andExpect(jsonPath("$.data.selectedCard.cardType").value("RESIDENT_CARD"))
                .andExpect(jsonPath("$.data.selectedCard.ownerType").value("USER"))
                .andExpect(jsonPath("$.data.retrievedSources[0].key").value("nickname"))
                .andExpect(jsonPath("$.data.retrievedSources[1].key").value("favoriteColor"))
                .andExpect(jsonPath("$.data.retrievedSources[2].key").value("favoriteFood"));
    }

    private RagInputCardDto residentCard() {
        return new RagInputCardDto(
                "user-pref-1-favorite-food",
                "RESIDENT_CARD",
                "USER",
                "aida",
                "주민 카드",
                "aida는 노란색을 좋아하고, 오므라이스를 좋아해.",
                List.of(
                        new RagInputCardItem("nickname", "닉네임", "aida"),
                        new RagInputCardItem("favoriteColor", "좋아하는 색", "노란색"),
                        new RagInputCardItem("favoriteFood", "좋아하는 음식", "오므라이스")
                )
        );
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
