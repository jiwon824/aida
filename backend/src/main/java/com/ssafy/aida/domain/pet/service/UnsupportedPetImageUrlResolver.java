package com.ssafy.aida.domain.pet.service;

import com.ssafy.aida.domain.pet.entity.PetDatasetImage;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.stereotype.Component;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;

@Component
@ConditionalOnMissingBean(S3Presigner.class)
public class UnsupportedPetImageUrlResolver implements PetImageUrlResolver {

    @Override
    public String resolve(PetDatasetImage image) {
        // TODO S14P31D105: Replace this temporary bean with the AWS S3 GET presigned URL resolver.
        throw new IllegalStateException("Pet image URL resolver is not configured.");
    }
}
