package com.ssafy.aida.support;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.Cookie;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

public final class CsrfTestHelper {

    private CsrfTestHelper() {
    }

    public static CsrfTokenContext getCsrfToken(MockMvc mockMvc, ObjectMapper objectMapper) throws Exception {
        MvcResult result = mockMvc.perform(get("/api/auth/csrf"))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode data = objectMapper.readTree(result.getResponse().getContentAsString()).get("data");
        Cookie cookie = result.getResponse().getCookie("AIDA-CSRF-TOKEN");

        assertThat(cookie).isNotNull();

        return new CsrfTokenContext(
                data.get("headerName").asText(),
                data.get("token").asText(),
                cookie
        );
    }

    public record CsrfTokenContext(
            String headerName,
            String token,
            Cookie cookie
    ) {
    }
}
