package com.ssafy.aida.global.config;

import java.net.http.HttpClient;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

@Configuration
@EnableConfigurationProperties(RagApiProperties.class)
public class RagRestClientConfig {

    private static final Logger log = LoggerFactory.getLogger(RagRestClientConfig.class);

    public static final String RAG_REST_CLIENT_BEAN = "ragRestClient";

    @Bean(RAG_REST_CLIENT_BEAN)
    public RestClient ragRestClient(RagApiProperties properties) {
        log.info("RAG FastAPI client initialized baseUrl={} connectTimeoutMs={} readTimeoutMs={}",
                properties.baseUrl(), properties.connectTimeoutMillis(), properties.readTimeoutMillis());

        HttpClient httpClient = HttpClient.newBuilder()
                .version(HttpClient.Version.HTTP_1_1)
                .connectTimeout(properties.connectTimeout())
                .build();

        JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(httpClient);
        requestFactory.setReadTimeout(properties.readTimeout());

        return RestClient.builder()
                .baseUrl(properties.baseUrl())
                .defaultHeader("Content-Type", MediaType.APPLICATION_JSON_VALUE)
                .requestFactory(requestFactory)
                .build();
    }
}
