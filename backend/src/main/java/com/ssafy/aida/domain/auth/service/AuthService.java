package com.ssafy.aida.domain.auth.service;

import com.ssafy.aida.domain.auth.dto.AuthUserResponse;
import com.ssafy.aida.domain.auth.dto.AuthMeResponse;
import com.ssafy.aida.domain.auth.dto.LoginRequest;
import com.ssafy.aida.domain.auth.dto.SignupRequest;
import com.ssafy.aida.domain.user.entity.User;
import com.ssafy.aida.domain.user.repository.UserRepository;
import com.ssafy.aida.global.exception.BusinessException;
import java.time.LocalDateTime;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private static final String DUPLICATE_MESSAGE = "이미 존재하는 데이터입니다.";
    private static final String VALIDATION_MESSAGE = "유효성 검증에 실패했습니다.";
    private static final String LOGIN_FAILURE_MESSAGE = "아이디 또는 비밀번호가 올바르지 않습니다.";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public AuthUserResponse signup(SignupRequest request) {
        validatePasswordConfirm(request);
        validateDuplicateUser(request);

        User user = new User(
                request.loginId(),
                request.nickname(),
                passwordEncoder.encode(request.password())
        );

        return AuthUserResponse.from(userRepository.save(user));
    }

    @Transactional
    public AuthUserResponse login(LoginRequest request) {
        User user = userRepository.findByLoginId(request.loginId())
                .orElseThrow(() -> new BusinessException(HttpStatus.UNAUTHORIZED, LOGIN_FAILURE_MESSAGE));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new BusinessException(HttpStatus.UNAUTHORIZED, LOGIN_FAILURE_MESSAGE);
        }

        user.updateLastLoginAt(LocalDateTime.now());
        return AuthUserResponse.from(user);
    }

    @Transactional(readOnly = true)
    public AuthMeResponse me(Optional<Long> loginUserId) {
        if (loginUserId.isEmpty()) {
            return AuthMeResponse.anonymous();
        }

        return userRepository.findById(loginUserId.get())
                .map(AuthMeResponse::fromAuthenticatedUser)
                .orElseGet(AuthMeResponse::anonymous);
    }

    private void validatePasswordConfirm(SignupRequest request) {
        if (!request.password().equals(request.passwordConfirm())) {
            throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, VALIDATION_MESSAGE);
        }
    }

    private void validateDuplicateUser(SignupRequest request) {
        if (userRepository.existsByLoginId(request.loginId())
                || userRepository.existsByNickname(request.nickname())) {
            throw new BusinessException(HttpStatus.CONFLICT, DUPLICATE_MESSAGE);
        }
    }
}
