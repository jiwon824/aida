package com.ssafy.aida.domain.pet.service;

import com.ssafy.aida.global.config.AwsS3Properties;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;

@Configuration
public class PetImageUrlResolverConfig {

    @Bean
    public PetImageUrlResolver petImageUrlResolver(
            ObjectProvider<S3Presigner> s3PresignerProvider,
            AwsS3Properties properties
    ) {
        S3Presigner s3Presigner = s3PresignerProvider.getIfAvailable();
        if (s3Presigner == null) {
            return new UnsupportedPetImageUrlResolver();
        }
        return new S3PetImageUrlResolver(s3Presigner, properties);
    }
}
