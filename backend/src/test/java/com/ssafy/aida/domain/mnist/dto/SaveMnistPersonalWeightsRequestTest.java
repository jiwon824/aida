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
                  "weightsJson": "{\\"dense_2\\":{\\"weights\\":[0.1,0.2],\\"biases\\":[0.3]}}",
                  "bestAccuracy": 0.91
                }
                """;

        SaveMnistPersonalWeightsRequest request =
                objectMapper.readValue(json, SaveMnistPersonalWeightsRequest.class);

        assertThat(request.weightsJson()).isEqualTo("{\"dense_2\":{\"weights\":[0.1,0.2],\"biases\":[0.3]}}");
        assertThat(request.bestAccuracy()).isEqualByComparingTo("0.91");
    }

    @Test
    void deserializesRequestWithoutBestAccuracy() throws Exception {
        String json = """
                {
                  "weightsJson": "{\\"dense_2\\":{\\"weights\\":[0.1,0.2],\\"biases\\":[0.3]}}"
                }
                """;

        SaveMnistPersonalWeightsRequest request =
                objectMapper.readValue(json, SaveMnistPersonalWeightsRequest.class);

        assertThat(request.weightsJson()).isEqualTo("{\"dense_2\":{\"weights\":[0.1,0.2],\"biases\":[0.3]}}");
        assertThat(request.bestAccuracy()).isNull();
    }

    @Test
    void rejectsBlankWeightsJson() {
        SaveMnistPersonalWeightsRequest request = new SaveMnistPersonalWeightsRequest(
                " ",
                BigDecimal.valueOf(0.91)
        );

        Set<String> invalidProperties = validate(request);

        assertThat(invalidProperties).contains("weightsJson");
    }

    @Test
    void rejectsNullWeightsJson() {
        SaveMnistPersonalWeightsRequest request = new SaveMnistPersonalWeightsRequest(
                null,
                BigDecimal.valueOf(0.91)
        );

        Set<String> invalidProperties = validate(request);

        assertThat(invalidProperties).contains("weightsJson");
    }

    @Test
    void allowsNullBestAccuracy() {
        SaveMnistPersonalWeightsRequest request = new SaveMnistPersonalWeightsRequest(
                "{\"dense_2\":{\"weights\":[0.1,0.2],\"biases\":[0.3]}}",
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

        assertThat(componentNames).containsExactly("personalWeightsId");
    }

    private Set<String> validate(SaveMnistPersonalWeightsRequest request) {
        return validator.validate(request).stream()
                .map(ConstraintViolation::getPropertyPath)
                .map(Object::toString)
                .collect(Collectors.toSet());
    }
}
