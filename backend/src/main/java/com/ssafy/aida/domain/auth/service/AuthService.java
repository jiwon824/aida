package com.ssafy.aida.domain.auth.service;

import com.ssafy.aida.domain.auth.dto.AuthMeResponse;
import com.ssafy.aida.domain.auth.dto.AuthUserResponse;
import com.ssafy.aida.domain.auth.dto.LoginRequest;
import com.ssafy.aida.domain.auth.dto.NicknameAvailabilityResponse;
import com.ssafy.aida.domain.auth.dto.SignupRequest;
import com.ssafy.aida.domain.character.entity.Character;
import com.ssafy.aida.domain.character.repository.CharacterRepository;
import com.ssafy.aida.domain.user.entity.User;
import com.ssafy.aida.domain.user.repository.UserRepository;
import com.ssafy.aida.global.exception.BusinessException;
import com.ssafy.aida.global.exception.ErrorCode;
import java.time.LocalDateTime;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private static final String BAD_REQUEST_MESSAGE = "잘못된 요청입니다.";
    private static final String LOGIN_FAILURE_MESSAGE = "닉네임 또는 비밀번호가 올바르지 않습니다.";

    private final UserRepository userRepository;
    private final CharacterRepository characterRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(
            UserRepository userRepository,
            CharacterRepository characterRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.characterRepository = characterRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public AuthUserResponse signup(SignupRequest request) {
        validatePasswordConfirm(request);
        validateDuplicateUser(request);
        Character selectedCharacter = getActiveCharacterOrThrow(request.selectedCharacterId());

        User user = new User(
                request.nickname(),
                passwordEncoder.encode(request.password()),
                selectedCharacter.getId()
        );

        return AuthUserResponse.from(userRepository.save(user), selectedCharacter);
    }

    @Transactional
    public AuthUserResponse login(LoginRequest request) {
        User user = userRepository.findByNickname(request.nickname())
                .orElseThrow(() -> new BusinessException(HttpStatus.UNAUTHORIZED, LOGIN_FAILURE_MESSAGE));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new BusinessException(HttpStatus.UNAUTHORIZED, LOGIN_FAILURE_MESSAGE);
        }

        user.updateLastLoginAt(LocalDateTime.now());
        return authUserResponse(user);
    }

    @Transactional(readOnly = true)
    public NicknameAvailabilityResponse checkNicknameAvailability(String nickname) {
        String trimmedNickname = nickname.trim();
        if (trimmedNickname.length() < 2 || trimmedNickname.length() > 10) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, BAD_REQUEST_MESSAGE);
        }

        return new NicknameAvailabilityResponse(
                trimmedNickname,
                !userRepository.existsByNickname(trimmedNickname)
        );
    }

    @Transactional(readOnly = true)
    public AuthMeResponse me(Optional<Long> loginUserId) {
        if (loginUserId.isEmpty()) {
            return AuthMeResponse.anonymous();
        }

        return userRepository.findById(loginUserId.get())
                .map(user -> new AuthMeResponse(true, authUserResponse(user)))
                .orElseGet(AuthMeResponse::anonymous);
    }

    private void validatePasswordConfirm(SignupRequest request) {
        if (!request.password().equals(request.passwordConfirm())) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, BAD_REQUEST_MESSAGE);
        }
    }

    private void validateDuplicateUser(SignupRequest request) {
        if (userRepository.existsByNickname(request.nickname())) {
            throw new BusinessException(ErrorCode.DUPLICATE_RESOURCE);
        }
    }

    private AuthUserResponse authUserResponse(User user) {
        if (user.getSelectedCharacterId() == null) {
            return AuthUserResponse.from(user);
        }

        return characterRepository.findByIdAndIsActiveTrue(user.getSelectedCharacterId())
                .map(character -> AuthUserResponse.from(user, character))
                .orElseGet(() -> AuthUserResponse.from(user));
    }

    private Character getActiveCharacterOrThrow(Long selectedCharacterId) {
        return characterRepository.findByIdAndIsActiveTrue(selectedCharacterId)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND));
    }
}
