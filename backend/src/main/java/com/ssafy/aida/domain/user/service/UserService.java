package com.ssafy.aida.domain.user.service;

import com.ssafy.aida.domain.character.entity.Character;
import com.ssafy.aida.domain.character.repository.CharacterRepository;
import com.ssafy.aida.domain.user.dto.MyProfileResponse;
import com.ssafy.aida.domain.user.dto.SelectedCharacterResponse;
import com.ssafy.aida.domain.user.dto.UpdateMyProfileRequest;
import com.ssafy.aida.domain.user.dto.UpdateMyProfileResponse;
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
        User user = getUserOrThrow(userId);

        Long selectedCharacterId = user.getSelectedCharacterId();
        if (selectedCharacterId == null) {
            return MyProfileResponse.from(user);
        }

        Character selectedCharacter = getActiveCharacterOrThrow(selectedCharacterId);

        return MyProfileResponse.from(user, toSelectedCharacterResponse(selectedCharacter));
    }

    @Transactional
    public UpdateMyProfileResponse updateMyProfile(Long userId, UpdateMyProfileRequest request) {
        User user = getUserOrThrow(userId);

        validateProfileNicknameForUpdate(userId, request.nickname());
        validateSelectedCharacterForUpdate(request.selectedCharacterId());

        user.updateProfile(request.nickname(), request.selectedCharacterId());

        Long selectedCharacterId = user.getSelectedCharacterId();
        if (selectedCharacterId == null) {
            return UpdateMyProfileResponse.from(user);
        }

        Character selectedCharacter = getActiveCharacterOrThrow(selectedCharacterId);
        return UpdateMyProfileResponse.from(user, toSelectedCharacterResponse(selectedCharacter));
    }

    @Transactional(readOnly = true)
    public void validateProfileNicknameForUpdate(Long userId, String nickname) {
        validateDuplicateNickname(nickname, userId);
    }

    @Transactional(readOnly = true)
    public void validateSelectedCharacterForUpdate(Long selectedCharacterId) {
        if (selectedCharacterId == null) {
            return;
        }

        characterRepository.findByIdAndIsActiveTrue(selectedCharacterId)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND));
    }

    private void validateDuplicateNickname(String nickname, Long userId) {
        if (userRepository.existsByNicknameAndIdNot(nickname, userId)) {
            throw new BusinessException(ErrorCode.DUPLICATE_RESOURCE);
        }
    }

    private User getUserOrThrow(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND));
    }

    private Character getActiveCharacterOrThrow(Long selectedCharacterId) {
        return characterRepository.findByIdAndIsActiveTrue(selectedCharacterId)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND));
    }

    private SelectedCharacterResponse toSelectedCharacterResponse(Character character) {
        return SelectedCharacterResponse.from(
                character.getId(),
                character.getName(),
                character.getImageUrl()
        );
    }
}
