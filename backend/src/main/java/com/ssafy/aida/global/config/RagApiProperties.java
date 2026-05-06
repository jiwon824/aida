package com.ssafy.aida.global.config;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "aida.rag")
public record RagApiProperties(
        String baseUrl,
        Long connectTimeoutMillis,
        Long readTimeoutMillis
) {

    private static final String DEFAULT_BASE_URL = "http://localhost:8001";
    private static final long DEFAULT_CONNECT_TIMEOUT_MILLIS = 3000L;
    private static final long DEFAULT_READ_TIMEOUT_MILLIS = 30000L;

    public RagApiProperties {
        if (baseUrl == null || baseUrl.isBlank()) {
            baseUrl = DEFAULT_BASE_URL;
        }
        if (connectTimeoutMillis == null || connectTimeoutMillis <= 0) {
            connectTimeoutMillis = DEFAULT_CONNECT_TIMEOUT_MILLIS;
        }
        if (readTimeoutMillis == null || readTimeoutMillis <= 0) {
            readTimeoutMillis = DEFAULT_READ_TIMEOUT_MILLIS;
        }
    }

    public Duration connectTimeout() {
        return Duration.ofMillis(connectTimeoutMillis);
    }

    public Duration readTimeout() {
        return Duration.ofMillis(readTimeoutMillis);
    }
}
