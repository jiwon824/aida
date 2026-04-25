package com.ssafy.aida.domain.pet.service;

import com.ssafy.aida.domain.pet.entity.PetDatasetImage;

public class UnsupportedPetImageUrlResolver implements PetImageUrlResolver {

    @Override
    public String resolve(PetDatasetImage image) {
        throw new IllegalStateException("Pet 이미지 URL 생성 기능이 비활성화되어 있습니다.");
    }
}
