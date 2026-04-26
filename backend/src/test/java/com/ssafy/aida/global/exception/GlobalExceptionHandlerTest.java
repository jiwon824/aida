package com.ssafy.aida.global.exception;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;

import com.ssafy.aida.domain.pet.exception.InvalidPetSplitException;
import com.ssafy.aida.domain.user.dto.UpdateMyProfileRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

class GlobalExceptionHandlerTest {

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders
                .standaloneSetup(new TestExceptionController())
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void businessExceptionReturnsGlobalFailureResponse() throws Exception {
        mockMvc.perform(get("/test/business-exception"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.message").value("이미 존재하는 데이터입니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void methodArgumentNotValidReturnsGlobalFailureResponse() throws Exception {
        mockMvc.perform(post("/test/validation")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void profileRequestTypeMismatchReturnsBadRequest() throws Exception {
        mockMvc.perform(post("/test/profile-validation")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nickname": "예지",
                                  "selectedCharacterId": "not-number"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void profileRequestBlankNicknameReturnsBadRequest() throws Exception {
        mockMvc.perform(post("/test/profile-validation")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nickname": "",
                                  "selectedCharacterId": null
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void profileRequestWhitespaceNicknameReturnsBadRequest() throws Exception {
        mockMvc.perform(post("/test/profile-validation")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nickname": "   ",
                                  "selectedCharacterId": null
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void profileRequestTooShortNicknameReturnsBadRequest() throws Exception {
        mockMvc.perform(post("/test/profile-validation")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nickname": "a",
                                  "selectedCharacterId": null
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void profileRequestTooLongNicknameReturnsBadRequest() throws Exception {
        mockMvc.perform(post("/test/profile-validation")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nickname": "123456789012345678901234567890123456789012345678901",
                                  "selectedCharacterId": null
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void profileRequestMissingNicknameReturnsBadRequest() throws Exception {
        mockMvc.perform(post("/test/profile-validation")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "selectedCharacterId": null
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void businessValidationFailurePolicyReturnsUnprocessableEntity() throws Exception {
        mockMvc.perform(get("/test/business-validation-exception"))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.status").value(422))
                .andExpect(jsonPath("$.message").value("유효성 검증에 실패했습니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void resourceNotFoundExceptionReturnsGlobalFailureResponse() throws Exception {
        mockMvc.perform(get("/test/resource-not-found"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("대상을 찾을 수 없습니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void duplicateResourceExceptionReturnsGlobalFailureResponse() throws Exception {
        mockMvc.perform(get("/test/duplicate-resource"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.message").value("이미 존재하는 데이터입니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void invalidPetSplitExceptionReturnsBadRequest() throws Exception {
        mockMvc.perform(get("/test/invalid-pet-split"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value(not(containsString("round1"))))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void payloadTooLargeReturnsGlobalFailureResponse() throws Exception {
        mockMvc.perform(get("/test/payload-too-large"))
                .andExpect(status().isPayloadTooLarge())
                .andExpect(jsonPath("$.status").value(413))
                .andExpect(jsonPath("$.message").value("MNIST 개인 가중치 요청 본문이 허용 크기를 초과했습니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @RestController
    private static class TestExceptionController {

        @GetMapping("/test/business-exception")
        void businessException() {
            throw new BusinessException(HttpStatus.CONFLICT, "이미 존재하는 데이터입니다.");
        }

        @GetMapping("/test/business-validation-exception")
        void businessValidationException() {
            throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, "유효성 검증에 실패했습니다.");
        }

        @GetMapping("/test/resource-not-found")
        void resourceNotFound() {
            throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND);
        }

        @GetMapping("/test/duplicate-resource")
        void duplicateResource() {
            throw new BusinessException(ErrorCode.DUPLICATE_RESOURCE);
        }

        @GetMapping("/test/invalid-pet-split")
        void invalidPetSplit() {
            throw new InvalidPetSplitException("round1");
        }

        @GetMapping("/test/payload-too-large")
        void payloadTooLarge() {
            throw new BusinessException(ErrorCode.MNIST_PERSONAL_WEIGHTS_PAYLOAD_TOO_LARGE);
        }

        @PostMapping("/test/validation")
        void validation(@Valid @RequestBody TestValidationRequest request) {
        }

        @PostMapping("/test/profile-validation")
        void profileValidation(@Valid @RequestBody UpdateMyProfileRequest request) {
        }
    }

    private record TestValidationRequest(
            @NotBlank
            String name
    ) {
    }
}
