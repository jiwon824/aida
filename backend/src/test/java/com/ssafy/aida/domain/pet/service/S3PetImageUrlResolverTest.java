package com.ssafy.aida.domain.pet.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.ssafy.aida.domain.pet.entity.PetDataset;
import com.ssafy.aida.domain.pet.entity.PetDatasetImage;
import com.ssafy.aida.domain.pet.model.PetImageGroupTag;
import com.ssafy.aida.domain.pet.model.PetLabel;
import com.ssafy.aida.domain.pet.model.PetSplitType;
import com.ssafy.aida.domain.pet.model.PetTrainingRound;
import com.ssafy.aida.global.config.AwsS3Properties;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;

class S3PetImageUrlResolverTest {

    private S3Presigner s3Presigner;
    private S3PetImageUrlResolver resolver;

    @BeforeEach
    void setUp() {
        s3Presigner = S3Presigner.builder()
                .region(Region.AP_NORTHEAST_2)
                .credentialsProvider(StaticCredentialsProvider.create(
                        AwsBasicCredentials.create("test-access-key", "test-secret-key")
                ))
                .build();
        resolver = new S3PetImageUrlResolver(
                s3Presigner,
                new AwsS3Properties(
                        "test-access-key",
                        "test-secret-key",
                        "ap-northeast-2",
                        "aida-pet-bucket",
                        600L
                )
        );
    }

    @AfterEach
    void tearDown() {
        s3Presigner.close();
    }

    @Test
    void resolveReturnsGetPresignedUrlFromS3BucketAndKey() {
        PetDatasetImage image = image(
                "aida-pet-bucket",
                "train_stage1/black_cat/black cat 001.jpg",
                "https://db.example.com/ignored.jpg"
        );

        String imageUrl = resolver.resolve(image);

        assertThat(imageUrl).startsWith("https://aida-pet-bucket.s3.ap-northeast-2.amazonaws.com/");
        assertThat(imageUrl).contains("train_stage1/black_cat/black%20cat%20001.jpg");
        assertThat(imageUrl).contains("X-Amz-Algorithm=AWS4-HMAC-SHA256");
        assertThat(imageUrl).contains("X-Amz-Credential=");
        assertThat(imageUrl).contains("X-Amz-Signature=");
        assertThat(imageUrl).contains("X-Amz-Expires=600");
        assertThat(imageUrl).doesNotContain("db.example.com");
    }

    @Test
    void resolveThrowsExceptionWhenBucketIsBlank() {
        PetDatasetImage image = image("", "train_stage1/black_cat/black_cat_001.jpg", null);

        assertThatThrownBy(() -> resolver.resolve(image))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("s3Bucket");
    }

    @Test
    void resolveThrowsExceptionWhenKeyIsBlank() {
        PetDatasetImage image = image("aida-pet-bucket", " ", null);

        assertThatThrownBy(() -> resolver.resolve(image))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("s3Key");
    }

    private PetDatasetImage image(String s3Bucket, String s3Key, String imageUrl) {
        return new PetDatasetImage(
                dataset(),
                PetLabel.CAT,
                PetImageGroupTag.BLACK_CAT,
                s3Bucket,
                s3Key,
                imageUrl,
                "black_cat_001.jpg",
                "image/jpeg",
                1024L,
                "BLACK",
                null,
                true
        );
    }

    private PetDataset dataset() {
        return new PetDataset(
                "train_stage1",
                "Stage 1 train",
                "Biased train split",
                PetTrainingRound.ROUND1,
                PetSplitType.TRAIN,
                true
        );
    }
}
