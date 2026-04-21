package com.ssafy.aida.global.response;

public record GlobalApiResponse<T>(
        int status,
        String message,
        T data
) {

    public static <T> GlobalApiResponse<T> of(int status, String message, T data) {
        return new GlobalApiResponse<>(status, message, data);
    }
}
