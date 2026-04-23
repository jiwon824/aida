package com.ssafy.aida.domain.pet.service;

import com.ssafy.aida.domain.pet.entity.PetDatasetImage;
import com.ssafy.aida.global.config.AwsS3Properties;
import java.net.URL;
import java.util.Objects;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBean;
import org.springframework.stereotype.Component;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;

@Component
@ConditionalOnBean(S3Presigner.class)
public class S3PetImageUrlResolver implements PetImageUrlResolver {

    private final S3Presigner s3Presigner;
    private final AwsS3Properties properties;

    public S3PetImageUrlResolver(S3Presigner s3Presigner, AwsS3Properties properties) {
        this.s3Presigner = s3Presigner;
        this.properties = properties;
    }

    @Override
    public String resolve(PetDatasetImage image) {
        Objects.requireNonNull(image, "image must not be null");
        String bucket = requireText(image.getS3Bucket(), "s3Bucket");
        String key = requireText(image.getS3Key(), "s3Key");

        GetObjectRequest getObjectRequest = GetObjectRequest.builder()
                .bucket(bucket)
                .key(key)
                .build();
        GetObjectPresignRequest presignRequest = GetObjectPresignRequest.builder()
                .signatureDuration(properties.presignedUrlExpiration())
                .getObjectRequest(getObjectRequest)
                .build();

        URL url = s3Presigner.presignGetObject(presignRequest).url();
        return Objects.requireNonNull(url, "presignedUrl must not be null").toString();
    }

    private String requireText(String value, String fieldName) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(fieldName + " must not be blank");
        }
        return value;
    }
}
