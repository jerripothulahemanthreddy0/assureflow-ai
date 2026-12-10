package com.careerpilot.module.auth.service;

import com.careerpilot.module.auth.dto.AuthResponse;
import com.careerpilot.module.auth.dto.LoginRequest;
import com.careerpilot.module.auth.dto.RegisterRequest;
import com.careerpilot.module.auth.dto.RegisterResponse;

public interface AuthService {
    RegisterResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    void verifyEmail(String token);
    void resendVerification(String email);
}