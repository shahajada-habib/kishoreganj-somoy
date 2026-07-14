package com.prantosoft.newsportal.auth;

public record LoginResponse(String token, String username, String role) {
}
