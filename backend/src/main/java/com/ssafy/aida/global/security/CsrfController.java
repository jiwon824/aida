package com.ssafy.aida.global.security;

import com.ssafy.aida.global.response.GlobalApiResponse;
import io.swagger.v3.oas.annotations.Parameter;
import org.springframework.http.HttpStatus;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CsrfController {

    @GetMapping("/api/auth/csrf")
    public GlobalApiResponse<CsrfTokenResponse> csrf(@Parameter(hidden = true) CsrfToken csrfToken) {
        return GlobalApiResponse.of(
                HttpStatus.OK.value(),
                "CSRF 토큰이 발급되었습니다.",
                new CsrfTokenResponse(csrfToken.getHeaderName(), csrfToken.getToken())
        );
    }
}
