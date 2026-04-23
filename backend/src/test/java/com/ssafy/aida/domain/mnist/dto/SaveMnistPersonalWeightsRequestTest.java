package com.ssafy.aida.domain.mnist.dto;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;

class SaveMnistPersonalWeightsRequestTest {

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

    @Test
    void deserializesAllRequestFieldsFromJson() throws Exception {
        String json = """
                {
                  "baseModelVersion": "mnist-base-v1",
                  "weightsData": "BASE64_ENCODED_WEIGHTS_DATA",
                  "sampleCount": 120,
                  "accuracyAfter": 0.91
                }
                """;

        SaveMnistPersonalWeightsRequest request =
                objectMapper.readValue(json, SaveMnistPersonalWeightsRequest.class);

        assertThat(request.baseModelVersion()).isEqualTo("mnist-base-v1");
        assertThat(request.weightsData()).isEqualTo("BASE64_ENCODED_WEIGHTS_DATA");
        assertThat(request.sampleCount()).isEqualTo(120);
        assertThat(request.accuracyAfter()).isEqualByComparingTo("0.91");
    }

    @Test
    void deserializesRequestWithoutAccuracyAfter() throws Exception {
        String json = """
                {
                  "baseModelVersion": "mnist-base-v1",
                  "weightsData": "BASE64_ENCODED_WEIGHTS_DATA",
                  "sampleCount": 120
                }
                """;

        SaveMnistPersonalWeightsRequest request =
                objectMapper.readValue(json, SaveMnistPersonalWeightsRequest.class);

        assertThat(request.baseModelVersion()).isEqualTo("mnist-base-v1");
        assertThat(request.weightsData()).isEqualTo("BASE64_ENCODED_WEIGHTS_DATA");
        assertThat(request.sampleCount()).isEqualTo(120);
        assertThat(request.accuracyAfter()).isNull();
    }

    @Test
    void rejectsBlankBaseModelVersion() {
        SaveMnistPersonalWeightsRequest request = new SaveMnistPersonalWeightsRequest(
                " ",
                "BASE64_ENCODED_WEIGHTS_DATA",
                120,
                BigDecimal.valueOf(0.91)
        );

        Set<String> invalidProperties = validate(request);

        assertThat(invalidProperties).contains("baseModelVersion");
    }

    @Test
    void rejectsBlankWeightsData() {
        SaveMnistPersonalWeightsRequest request = new SaveMnistPersonalWeightsRequest(
                "mnist-base-v1",
                " ",
                120,
                BigDecimal.valueOf(0.91)
        );

        Set<String> invalidProperties = validate(request);

        assertThat(invalidProperties).contains("weightsData");
    }

    @Test
    void rejectsNullSampleCount() {
        SaveMnistPersonalWeightsRequest request = new SaveMnistPersonalWeightsRequest(
                "mnist-base-v1",
                "BASE64_ENCODED_WEIGHTS_DATA",
                null,
                BigDecimal.valueOf(0.91)
        );

        Set<String> invalidProperties = validate(request);

        assertThat(invalidProperties).contains("sampleCount");
    }

    @Test
    void rejectsZeroSampleCount() {
        SaveMnistPersonalWeightsRequest request = new SaveMnistPersonalWeightsRequest(
                "mnist-base-v1",
                "BASE64_ENCODED_WEIGHTS_DATA",
                0,
                BigDecimal.valueOf(0.91)
        );

        Set<String> invalidProperties = validate(request);

        assertThat(invalidProperties).contains("sampleCount");
    }

    @Test
    void allowsNullAccuracyAfter() {
        SaveMnistPersonalWeightsRequest request = new SaveMnistPersonalWeightsRequest(
                "mnist-base-v1",
                "BASE64_ENCODED_WEIGHTS_DATA",
                120,
                null
        );

        Set<String> invalidProperties = validate(request);

        assertThat(invalidProperties).isEmpty();
    }

    @Test
    void responseContainsOnlyRequiredFields() {
        Set<String> componentNames = Arrays.stream(SaveMnistPersonalWeightsResponse.class.getRecordComponents())
                .map(component -> component.getName())
                .collect(Collectors.toSet());

        assertThat(componentNames).containsExactlyInAnyOrder("personalWeightsId", "baseModelVersion");
    }

    private Set<String> validate(SaveMnistPersonalWeightsRequest request) {
        return validator.validate(request).stream()
                .map(ConstraintViolation::getPropertyPath)
                .map(Object::toString)
                .collect(Collectors.toSet());
    }
}
