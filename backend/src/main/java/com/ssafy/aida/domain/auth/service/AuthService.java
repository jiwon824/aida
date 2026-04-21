package com.ssafy.aida.domain.auth.service;

import com.ssafy.aida.domain.auth.dto.AuthUserResponse;
import com.ssafy.aida.domain.auth.dto.SignupRequest;
import com.ssafy.aida.domain.user.entity.User;
import com.ssafy.aida.domain.user.repository.UserRepository;
import com.ssafy.aida.global.exception.BusinessException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private static final String DUPLICATE_MESSAGE = "이미 존재하는 데이터입니다.";
    private static final String VALIDATION_MESSAGE = "유효성 검증에 실패했습니다.";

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
