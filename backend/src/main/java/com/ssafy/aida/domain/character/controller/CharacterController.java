package com.ssafy.aida.domain.character.controller;

import com.ssafy.aida.domain.character.dto.GetCharactersResponse;
import com.ssafy.aida.domain.character.service.CharacterService;
import com.ssafy.aida.global.response.GlobalApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/characters")
public class CharacterController {

    private static final String SUCCESS_MESSAGE = "캐릭터 목록 조회가 완료되었습니다.";

    private final CharacterService characterService;

    public CharacterController(CharacterService characterService) {
        this.characterService = characterService;
    }

    @GetMapping
    public ResponseEntity<GlobalApiResponse<GetCharactersResponse>> getCharacters() {
        GetCharactersResponse response = characterService.getCharacters();

        return ResponseEntity.ok(GlobalApiResponse.of(
                HttpStatus.OK.value(),
                SUCCESS_MESSAGE,
                response
        ));
    }
}
