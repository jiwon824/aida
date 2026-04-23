package com.ssafy.aida.global.config;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "aws")
public record AwsS3Properties(
        String accessKeyId,
        String secretAccessKey,
        String region,
        String s3Bucket,
        Long presignedUrlExpirationSeconds
) {

    private static final String DEFAULT_REGION = "ap-northeast-2";
    private static final long DEFAULT_PRESIGNED_URL_EXPIRATION_SECONDS = 600L;

    public AwsS3Properties {
        if (region == null || region.isBlank()) {
            region = DEFAULT_REGION;
        }
        if (presignedUrlExpirationSeconds == null || presignedUrlExpirationSeconds <= 0) {
            presignedUrlExpirationSeconds = DEFAULT_PRESIGNED_URL_EXPIRATION_SECONDS;
        }
    }

    public Duration presignedUrlExpiration() {
        return Duration.ofSeconds(presignedUrlExpirationSeconds);
    }
}
