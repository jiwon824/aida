package com.ssafy.aida.domain.mnist.service;

import com.ssafy.aida.global.config.AwsS3Properties;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;

@Configuration
public class MnistImageUrlResolverConfig {

    @Bean
    public MnistImageUrlResolver mnistImageUrlResolver(
            ObjectProvider<S3Presigner> s3PresignerProvider,
            AwsS3Properties properties
    ) {
        S3Presigner s3Presigner = s3PresignerProvider.getIfAvailable();
        if (s3Presigner == null) {
            return new UnsupportedMnistImageUrlResolver();
        }
        return new S3MnistImageUrlResolver(s3Presigner, properties);
    }
}
