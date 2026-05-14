package com.ssafy.aida.domain.auth.controller;

import com.ssafy.aida.domain.auth.dto.AuthMeResponse;
import com.ssafy.aida.domain.auth.dto.AuthUserResponse;
import com.ssafy.aida.domain.auth.dto.LoginRequest;
import com.ssafy.aida.domain.auth.dto.LogoutResponse;
import com.ssafy.aida.domain.auth.dto.NicknameAvailabilityResponse;
import com.ssafy.aida.domain.auth.dto.SignupRequest;
import com.ssafy.aida.domain.auth.service.AuthService;
import com.ssafy.aida.domain.auth.session.AuthSessionManager;
import com.ssafy.aida.global.response.GlobalApiResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final AuthSessionManager authSessionManager;

    public AuthController(AuthService authService, AuthSessionManager authSessionManager) {
        this.authService = authService;
        this.authSessionManager = authSessionManager;
    }

    @GetMapping("/nickname/available")
    public ResponseEntity<GlobalApiResponse<NicknameAvailabilityResponse>> checkNicknameAvailability(
            @RequestParam String nickname
    ) {
        NicknameAvailabilityResponse response = authService.checkNicknameAvailability(nickname);
        return ResponseEntity.ok(GlobalApiResponse.of(
                HttpStatus.OK.value(),
                "Nickname availability checked.",
                response
        ));
    }

    @PostMapping("/signup")
    public ResponseEntity<GlobalApiResponse<AuthUserResponse>> signup(
            @Valid @RequestBody SignupRequest request
    ) {
        AuthUserResponse response = authService.signup(request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(GlobalApiResponse.of(
                        HttpStatus.CREATED.value(),
                        "회원가입이 완료되었습니다.",
                        response
                ));
    }

    @PostMapping("/login")
    public ResponseEntity<GlobalApiResponse<AuthUserResponse>> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest
    ) {
        AuthUserResponse response = authService.login(request);
        authSessionManager.establishLoginSession(httpRequest, response.userId());

        return ResponseEntity.ok(GlobalApiResponse.of(
                HttpStatus.OK.value(),
                "로그인이 완료되었습니다.",
                response
        ));
    }

    @GetMapping("/me")
    public ResponseEntity<GlobalApiResponse<AuthMeResponse>> me(HttpServletRequest request) {
        AuthMeResponse response = authService.me(authSessionManager.getLoginUserId(request));

        return ResponseEntity.ok(GlobalApiResponse.of(
                HttpStatus.OK.value(),
                "세션 확인이 완료되었습니다.",
                response
        ));
    }

    @PostMapping("/logout")
    public ResponseEntity<GlobalApiResponse<LogoutResponse>> logout(HttpServletRequest request) {
        authSessionManager.logout(request);

        ResponseCookie expiredCookie = ResponseCookie.from("AIDASESSION", "")
                .path("/")
                .maxAge(0)
                .httpOnly(true)
                .sameSite("Lax")
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, expiredCookie.toString())
                .body(GlobalApiResponse.of(
                        HttpStatus.OK.value(),
                        "로그아웃이 완료되었습니다.",
                        LogoutResponse.success()
                ));
    }
}
