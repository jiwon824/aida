package com.ssafy.aida.domain.pet.dto;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.ssafy.aida.domain.pet.model.PetImageGroupTag;
import com.ssafy.aida.domain.pet.model.PetLabel;
import com.ssafy.aida.domain.pet.model.PetSplit;
import java.time.LocalDateTime;
import java.util.Iterator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.Test;

class PetRandomImagesResponseTest {

    private final ObjectMapper objectMapper = new ObjectMapper()
            .registerModule(new JavaTimeModule())
            .disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);

    @Test
    void petRandomImagesResponseUsesSplitCode() {
        PetRandomImagesResponse response = PetRandomImagesResponse.of(
                PetSplit.TRAIN_STAGE1,
                List.of()
        );

        assertThat(response.split()).isEqualTo("train_stage1");
        assertThat(response.groups()).isEmpty();
    }

    @Test
    void petImageGroupResponseUsesEnumNamesAndRequestedCount() {
        PetImageResponse image = PetImageResponse.of(
                1L,
                PetLabel.CAT,
                "train_stage1",
                PetImageGroupTag.BLACK_CAT,
                "https://cdn.example.com/pet/train_stage1/black_cat/black_cat_001.jpg",
                "image/jpeg",
                LocalDateTime.of(2026, 4, 25, 10, 30),
                "BLACK",
                "INDOOR"
        );

        PetImageGroupResponse response = PetImageGroupResponse.of(
                PetImageGroupTag.BLACK_CAT,
                PetLabel.CAT,
                10,
                List.of(image)
        );

        assertThat(response.groupTag()).isEqualTo("BLACK_CAT");
        assertThat(response.label()).isEqualTo("CAT");
        assertThat(response.requestedCount()).isEqualTo(10);
        assertThat(response.images()).containsExactly(image);
    }

    @Test
    void petImageResponseUsesEnumNamesAndAllowsNullableTags() {
        PetImageResponse response = PetImageResponse.of(
                1L,
                PetLabel.DOG,
                "train_stage1",
                PetImageGroupTag.WHITE_DOG,
                "https://cdn.example.com/pet/train_stage1/white_dog/white_dog_001.jpg",
                "image/jpeg",
                LocalDateTime.of(2026, 4, 25, 11, 0),
                null,
                null
        );

        assertThat(response.id()).isEqualTo(1L);
        assertThat(response.label()).isEqualTo("DOG");
        assertThat(response.split()).isEqualTo("train_stage1");
        assertThat(response.groupTag()).isEqualTo("WHITE_DOG");
        assertThat(response.imageUrl()).isEqualTo("https://cdn.example.com/pet/train_stage1/white_dog/white_dog_001.jpg");
        assertThat(response.contentType()).isEqualTo("image/jpeg");
        assertThat(response.createdAt()).isEqualTo(LocalDateTime.of(2026, 4, 25, 11, 0));
        assertThat(response.colorTag()).isNull();
        assertThat(response.backgroundTag()).isNull();
    }

    @Test
    void factoryMethodsRejectNullRequiredValues() {
        assertThatThrownBy(() -> PetRandomImagesResponse.of(PetSplit.TEST, null))
                .isInstanceOf(NullPointerException.class)
                .hasMessageContaining("groups");

        assertThatThrownBy(() -> PetImageGroupResponse.of(
                PetImageGroupTag.BLACK_CAT,
                PetLabel.CAT,
                10,
                null
        ))
                .isInstanceOf(NullPointerException.class)
                .hasMessageContaining("images");

        assertThatThrownBy(() -> PetImageResponse.of(
                1L,
                PetLabel.CAT,
                null,
                PetImageGroupTag.BLACK_CAT,
                null,
                null,
                null,
                "BLACK",
                "INDOOR"
        ))
                .isInstanceOf(NullPointerException.class)
                .hasMessageContaining("split");
    }

    @Test
    void requestedCountIsIndependentFromImagesSize() {
        PetImageResponse image = PetImageResponse.of(
                1L,
                PetLabel.CAT,
                "train_stage1",
                PetImageGroupTag.BLACK_CAT,
                "https://cdn.example.com/pet/train_stage1/black_cat/black_cat_001.jpg",
                "image/jpeg",
                null,
                "BLACK",
                "INDOOR"
        );

        PetImageGroupResponse response = PetImageGroupResponse.of(
                PetImageGroupTag.BLACK_CAT,
                PetLabel.CAT,
                10,
                List.of(image)
        );

        assertThat(response.requestedCount()).isEqualTo(10);
        assertThat(response.images()).hasSize(1);
    }

    @Test
    void emptyImagesAreSerializedAsEmptyArray() throws Exception {
        PetRandomImagesResponse response = PetRandomImagesResponse.of(
                PetSplit.TRAIN_STAGE1,
                List.of(PetImageGroupResponse.of(
                        PetImageGroupTag.BLACK_CAT,
                        PetLabel.CAT,
                        10,
                        List.of()
                ))
        );

        JsonNode root = objectMapper.readTree(objectMapper.writeValueAsString(response));

        assertThat(root.get("groups").get(0).get("images").isArray()).isTrue();
        assertThat(root.get("groups").get(0).get("images")).isEmpty();
    }

    @Test
    void serializedImageFieldSetDoesNotExposeStorageFields() throws Exception {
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
                                "https://cdn.example.com/pet/train_stage1/black_cat/black_cat_001.jpg",
                                "image/jpeg",
                                LocalDateTime.of(2026, 4, 25, 12, 0),
                                "BLACK",
                                "INDOOR"
                        ))
                ))
        );

        JsonNode image = objectMapper.readTree(objectMapper.writeValueAsString(response))
                .get("groups")
                .get(0)
                .get("images")
                .get(0);

        assertThat(fieldNames(image))
                .containsExactly(
                        "id",
                        "label",
                        "split",
                        "groupTag",
                        "imageUrl",
                        "contentType",
                        "createdAt",
                        "colorTag",
                        "backgroundTag"
                );
    }

    private Set<String> fieldNames(JsonNode node) {
        Set<String> fieldNames = new LinkedHashSet<>();
        Iterator<String> iterator = node.fieldNames();
        while (iterator.hasNext()) {
            fieldNames.add(iterator.next());
        }
        return fieldNames;
    }
}
