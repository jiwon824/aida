package com.ssafy.aida.domain.pet.controller;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.ssafy.aida.domain.pet.dto.PetImageGroupResponse;
import com.ssafy.aida.domain.pet.dto.PetImageResponse;
import com.ssafy.aida.domain.pet.dto.PetRandomImagesResponse;
import com.ssafy.aida.domain.pet.exception.InvalidPetSplitException;
import com.ssafy.aida.domain.pet.model.PetImageGroupTag;
import com.ssafy.aida.domain.pet.model.PetLabel;
import com.ssafy.aida.domain.pet.model.PetSplit;
import com.ssafy.aida.domain.pet.service.PetRandomImageService;
import com.ssafy.aida.global.exception.GlobalExceptionHandler;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

@ExtendWith(MockitoExtension.class)
class PetImageControllerTest {

    @Mock
    private PetRandomImageService petRandomImageService;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders
                .standaloneSetup(new PetImageController(petRandomImageService))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void getRandomImagesReturnsGlobalResponse() throws Exception {
        PetRandomImagesResponse response = PetRandomImagesResponse.of(
                PetSplit.TRAIN_STAGE1,
                List.of(PetImageGroupResponse.of(
                        PetImageGroupTag.BLACK_CAT,
                        PetLabel.CAT,
                        10,
                        List.of(PetImageResponse.of(
                                1L,
                                PetLabel.CAT,
                                "train_stage1",
                                PetImageGroupTag.BLACK_CAT,
                                "https://signed.example.com/pet/train_stage1/black_cat/1.jpg",
                                "image/jpeg",
                                null,
                                "BLACK",
                                "INDOOR"
                        ))
                ))
        );
        given(petRandomImageService.getRandomImages("train_stage1", "mock-session")).willReturn(response);

        mockMvc.perform(get("/api/pet/splits/train_stage1/images/random")
                        .queryParam("sessionId", "mock-session"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value("Pet split 이미지 목록 조회가 완료되었습니다."))
                .andExpect(jsonPath("$.data.split").value("train_stage1"))
                .andExpect(jsonPath("$.data.groups[0].groupTag").value("BLACK_CAT"))
                .andExpect(jsonPath("$.data.groups[0].label").value("CAT"))
                .andExpect(jsonPath("$.data.groups[0].requestedCount").value(10))
                .andExpect(jsonPath("$.data.groups[0].images[0].id").value(1))
                .andExpect(jsonPath("$.data.groups[0].images[0].split").value("train_stage1"))
                .andExpect(jsonPath("$.data.groups[0].images[0].imageUrl")
                        .value("https://signed.example.com/pet/train_stage1/black_cat/1.jpg"))
                .andExpect(jsonPath("$.data.groups[0].images[0].contentType").value("image/jpeg"));

        verify(petRandomImageService).getRandomImages("train_stage1", "mock-session");
    }

    @Test
    void getRandomImagesReturnsBadRequestForInvalidSplit() throws Exception {
        given(petRandomImageService.getRandomImages("round1", "mock-session"))
                .willThrow(new InvalidPetSplitException("round1"));

        mockMvc.perform(get("/api/pet/splits/round1/images/random")
                        .queryParam("sessionId", "mock-session"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value(not(containsString("round1"))))
                .andExpect(jsonPath("$.data").doesNotExist());

        verify(petRandomImageService).getRandomImages("round1", "mock-session");
    }
}
