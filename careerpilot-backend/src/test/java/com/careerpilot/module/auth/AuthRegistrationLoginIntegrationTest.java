package com.careerpilot.module.auth;

import com.careerpilot.common.exception.EmailNotVerifiedException;
import com.careerpilot.module.auth.dto.AuthResponse;
import com.careerpilot.module.auth.dto.LoginRequest;
import com.careerpilot.module.auth.dto.RegisterRequest;
import com.careerpilot.module.auth.dto.RegisterResponse;
import com.careerpilot.module.auth.service.AuthService;
import com.careerpilot.module.auth.service.EmailService;
import com.careerpilot.module.user.entity.Role;
import com.careerpilot.module.user.entity.User;
import com.careerpilot.module.user.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

@SpringBootTest
@Transactional
class AuthRegistrationLoginIntegrationTest {

    @Autowired
    private AuthService authService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @MockBean
    private EmailService emailService;

    @Test
    @DisplayName("Newly registered user persists emailVerified=false and is blocked from logging in")
    void newRegistrationPersistsUnverifiedAndBlocksLogin() {
        when(emailService.sendVerificationEmail(anyString(), anyString())).thenReturn(true);

        RegisterRequest registerRequest = RegisterRequest.builder()
                .fullName("New Candidate")
                .email("new.candidate@example.com")
                .password("Password123!")
                .build();

        RegisterResponse registerResponse = authService.register(registerRequest);
        assertTrue(registerResponse.isVerificationRequired());

        User saved = userRepository.findByEmail("new.candidate@example.com").orElseThrow();
        assertFalse(saved.isEmailVerified(), "New registration must persist emailVerified=false");

        LoginRequest loginRequest = LoginRequest.builder()
                .email("new.candidate@example.com")
                .password("Password123!")
                .build();

        assertThrows(EmailNotVerifiedException.class, () -> authService.login(loginRequest));
    }

    @Test
    @DisplayName("Existing verified user can still log in without re-verifying")
    void existingVerifiedUserCanLogin() {
        User legacyVerified = User.builder()
                .email("legacy.verified@example.com")
                .password(passwordEncoder.encode("Password123!"))
                .fullName("Legacy Verified User")
                .role(Role.ROLE_USER)
                .emailVerified(true)
                .build();
        userRepository.save(legacyVerified);

        LoginRequest loginRequest = LoginRequest.builder()
                .email("legacy.verified@example.com")
                .password("Password123!")
                .build();

        AuthResponse authResponse = authService.login(loginRequest);
        assertNotNull(authResponse.getToken());
        assertEquals("legacy.verified@example.com", authResponse.getEmail());
    }
}
