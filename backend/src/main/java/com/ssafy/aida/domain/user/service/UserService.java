package com.ssafy.aida.domain.user.service;

import com.ssafy.aida.domain.character.entity.Character;
import com.ssafy.aida.domain.character.repository.CharacterRepository;
import com.ssafy.aida.domain.user.dto.MyProfileResponse;
import com.ssafy.aida.domain.user.dto.SelectedCharacterResponse;
import com.ssafy.aida.domain.user.entity.User;
import com.ssafy.aida.domain.user.repository.UserRepository;
import com.ssafy.aida.global.exception.BusinessException;
import com.ssafy.aida.global.exception.ErrorCode;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final CharacterRepository characterRepository;

    public UserService(UserRepository userRepository, CharacterRepository characterRepository) {
        this.userRepository = userRepository;
        this.characterRepository = characterRepository;
    }

    @Transactional(readOnly = true)
    public MyProfileResponse getMyProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND));

        Long selectedCharacterId = user.getSelectedCharacterId();
        if (selectedCharacterId == null) {
            return MyProfileResponse.from(user);
        }

        Character selectedCharacter = characterRepository.findByIdAndIsActiveTrue(selectedCharacterId)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND));

        return MyProfileResponse.from(user, SelectedCharacterResponse.from(
                selectedCharacter.getId(),
                selectedCharacter.getName(),
                selectedCharacter.getImageUrl()
        ));
    }

    @Transactional(readOnly = true)
    public void validateProfileNicknameForUpdate(Long userId, String nickname) {
        validateDuplicateNickname(nickname, userId);
    }

    private void validateDuplicateNickname(String nickname, Long userId) {
        if (userRepository.existsByNicknameAndIdNot(nickname, userId)) {
            throw new BusinessException(ErrorCode.DUPLICATE_RESOURCE);
        }
    }
}
