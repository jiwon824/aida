package com.ssafy.aida.domain.pet.service;

import com.ssafy.aida.domain.pet.entity.PetDatasetImage;

public interface PetImageUrlResolver {

    String resolve(PetDatasetImage image);
}
