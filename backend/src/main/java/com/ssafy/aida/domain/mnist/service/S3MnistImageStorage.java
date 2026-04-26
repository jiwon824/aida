package com.ssafy.aida.domain.mnist.service;

import com.ssafy.aida.global.config.AwsS3Properties;
import java.io.IOException;
import java.io.InputStream;
import java.util.UUID;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

public class S3MnistImageStorage implements MnistImageStorage {

    private final S3Client s3Client;
    private final AwsS3Properties properties;

    public S3MnistImageStorage(S3Client s3Client, AwsS3Properties properties) {
        this.s3Client = s3Client;
        this.properties = properties;
    }

    @Override
    public String upload(Long userId, MultipartFile image) {
        String key = "mnist/" + userId + "/" + UUID.randomUUID() + ".png";
        PutObjectRequest request = PutObjectRequest.builder()
                .bucket(requireBucket())
                .key(key)
                .contentType(image.getContentType())
                .build();

        try (InputStream inputStream = image.getInputStream()) {
            s3Client.putObject(request, RequestBody.fromInputStream(inputStream, image.getSize()));
            return key;
        } catch (IOException | RuntimeException exception) {
            throw new IllegalStateException("MNIST image upload failed.", exception);
        }
    }

    @Override
    public void delete(String s3Key) {
        try {
            s3Client.deleteObject(DeleteObjectRequest.builder()
                    .bucket(requireBucket())
                    .key(s3Key)
                    .build());
        } catch (RuntimeException exception) {
            throw new IllegalStateException("MNIST image delete failed.", exception);
        }
    }

    private String requireBucket() {
        String bucket = properties.s3Bucket();
        if (bucket == null || bucket.isBlank()) {
            throw new IllegalStateException("AWS S3 bucket is not configured.");
        }
        return bucket;
    }
}
