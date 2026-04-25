package com.ssafy.aida.domain.mnist.service;

import com.ssafy.aida.global.config.AwsS3Properties;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import software.amazon.awssdk.services.s3.S3Client;

@Configuration
public class MnistImageStorageConfig {

    @Bean
    public MnistImageStorage mnistImageStorage(
            ObjectProvider<S3Client> s3ClientProvider,
            AwsS3Properties properties
    ) {
        S3Client s3Client = s3ClientProvider.getIfAvailable();
        if (s3Client == null) {
            return new UnsupportedMnistImageStorage();
        }
        return new S3MnistImageStorage(s3Client, properties);
    }
}
