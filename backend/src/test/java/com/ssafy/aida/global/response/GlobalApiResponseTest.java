package com.ssafy.aida.global.response;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

class GlobalApiResponseTest {

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    void ofCreatesResponseWithStatusMessageAndData() {
        TestData data = new TestData("test");

        GlobalApiResponse<TestData> response = GlobalApiResponse.of(200, "OK", data);

        assertThat(response.status()).isEqualTo(200);
        assertThat(response.message()).isEqualTo("OK");
        assertThat(response.data()).isSameAs(data);
    }

    @Test
    void ofAllowsNullData() {
        GlobalApiResponse<Void> response = GlobalApiResponse.of(200, "OK", null);

        assertThat(response.status()).isEqualTo(200);
        assertThat(response.message()).isEqualTo("OK");
        assertThat(response.data()).isNull();
    }

    @Test
    void serializesStatusMessageAndDataFields() throws Exception {
        GlobalApiResponse<TestData> response = GlobalApiResponse.of(200, "OK", new TestData("test"));

        JsonNode json = objectMapper.readTree(objectMapper.writeValueAsString(response));

        assertThat(json.get("status").asInt()).isEqualTo(200);
        assertThat(json.get("message").asText()).isEqualTo("OK");
        assertThat(json.get("data").get("value").asText()).isEqualTo("test");
        assertThat(json.has("code")).isFalse();
        assertThat(json.has("result")).isFalse();
    }

    private record TestData(String value) {
    }
}
