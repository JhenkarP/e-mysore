package com.emysore.ecom_mysore_backend.model;

import lombok.Data;

@Data
public class ApiResponse {
    private String error;
    private Long userId;
    private String username;
    private String role;
    private String token;

    public ApiResponse(String error, Long userId, String username, String role, String token) {
        this.error = error;
        this.userId = userId;
        this.username = username;
        this.role = role;
        this.token = token;
    }
}
