package com.ssafy.aida.domain.pet.dto;

public record PetSessionStartRequest(
        String mode
) {
    public String normalizedMode() {
        return mode == null || mode.isBlank() ? "default" : mode.trim();
    }
}

