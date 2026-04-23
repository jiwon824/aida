package com.ssafy.aida.domain.user.controller;

import com.ssafy.aida.domain.user.dto.MyProfileResponse;
import com.ssafy.aida.domain.user.dto.UpdateMyProfileRequest;
import com.ssafy.aida.domain.user.dto.UpdateMyProfileResponse;
import com.ssafy.aida.domain.user.service.UserService;
import com.ssafy.aida.global.response.GlobalApiResponse;
import com.ssafy.aida.global.security.AuthenticatedUserPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private static final String MY_PROFILE_SUCCESS_MESSAGE = "프로필 조회가 완료되었습니다.";
    private static final String UPDATE_MY_PROFILE_SUCCESS_MESSAGE = "프로필 수정이 완료되었습니다.";

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public ResponseEntity<GlobalApiResponse<MyProfileResponse>> getMyProfile(
            @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        MyProfileResponse response = userService.getMyProfile(principal.userId());

        return ResponseEntity.ok(GlobalApiResponse.of(
                HttpStatus.OK.value(),
                MY_PROFILE_SUCCESS_MESSAGE,
                response
        ));
    }

    @PatchMapping("/me")
    public ResponseEntity<GlobalApiResponse<UpdateMyProfileResponse>> updateMyProfile(
            @AuthenticationPrincipal AuthenticatedUserPrincipal principal,
            @Valid @RequestBody UpdateMyProfileRequest request
    ) {
        UpdateMyProfileResponse response = userService.updateMyProfile(principal.userId(), request);

        return ResponseEntity.ok(GlobalApiResponse.of(
                HttpStatus.OK.value(),
                UPDATE_MY_PROFILE_SUCCESS_MESSAGE,
                response
        ));
    }
}
