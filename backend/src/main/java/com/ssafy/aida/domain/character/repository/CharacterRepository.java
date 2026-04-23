package com.ssafy.aida.domain.character.repository;

import com.ssafy.aida.domain.character.entity.Character;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CharacterRepository extends JpaRepository<Character, Long> {

    Optional<Character> findByIdAndIsActiveTrue(Long id);
}
