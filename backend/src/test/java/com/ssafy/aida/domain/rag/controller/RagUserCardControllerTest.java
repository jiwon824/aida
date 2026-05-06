package com.ssafy.aida.domain.rag.controller;

import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.aida.domain.rag.dto.GetUserCardResponse;
import com.ssafy.aida.domain.rag.dto.RagInputCardDto;
import com.ssafy.aida.domain.rag.dto.RagInputCardItem;
import com.ssafy.aida.domain.rag.dto.SaveUserCardRequest;
import com.ssafy.aida.domain.rag.dto.SaveUserCardResponse;
import com.ssafy.aida.domain.rag.service.RagUserCardService;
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
class RagUserCardControllerTest {

    @Mock
    private RagUserCardService ragUserCardService;

    private ObjectMapper objectMapper;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        objectMapper = Jackson2ObjectMapperBuilder.json().build();
        mockMvc = MockMvcBuilders
                .standaloneSetup(new RagUserCardController(ragUserCardService))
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
    void getUserCardReturnsResidentCardContract() throws Exception {
        setAuthenticatedUser(1L);
        given(ragUserCardService.getUserCard(1L)).willReturn(new GetUserCardResponse(true, residentCard()));

        mockMvc.perform(get("/api/rag/user-card"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.data.card.cardId").value("user-pref-1-favorite-food"))
                .andExpect(jsonPath("$.data.card.cardType").value("RESIDENT_CARD"))
                .andExpect(jsonPath("$.data.card.items[0].key").value("nickname"))
                .andExpect(jsonPath("$.data.card.items[1].key").value("favoriteColor"))
                .andExpect(jsonPath("$.data.card.items[2].key").value("favoriteFood"))
                .andExpect(jsonPath("$.data.card.items[?(@.key == 'yesterdayFood')]").isEmpty());
    }

    @Test
    void saveUserCardAcceptsRequestWithoutYesterdayFood() throws Exception {
        setAuthenticatedUser(1L);
        SaveUserCardRequest request = new SaveUserCardRequest("노란색", "오므라이스", null);
        given(ragUserCardService.saveUserCard(1L, request))
                .willReturn(new SaveUserCardResponse(residentCard()));

        mockMvc.perform(post("/api/rag/user-card")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.card.cardType").value("RESIDENT_CARD"))
                .andExpect(jsonPath("$.data.card.items[?(@.key == 'yesterdayFood')]").isEmpty());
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
