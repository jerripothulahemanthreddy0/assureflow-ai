package com.careerpilot.module.auth;

import com.careerpilot.common.exception.DuplicateResourceException;
import com.careerpilot.common.exception.EmailNotVerifiedException;
import com.careerpilot.module.auth.dto.AuthResponse;
import com.careerpilot.module.auth.dto.LoginRequest;
import com.careerpilot.module.auth.dto.RegisterRequest;
import com.careerpilot.module.auth.dto.RegisterResponse;
import com.careerpilot.module.auth.service.AuthServiceImpl;
import com.careerpilot.module.auth.service.EmailService;
import com.careerpilot.module.auth.service.EmailVerificationTokenService;
import com.careerpilot.module.user.entity.Role;
import com.careerpilot.module.user.entity.User;
import com.careerpilot.module.user.repository.UserRepository;
import com.careerpilot.security.JwtTokenProvider;
import com.careerpilot.security.UserPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtTokenProvider tokenProvider;

    @Mock
    private EmailVerificationTokenService tokenService;

    @Mock
    private EmailService emailService;

    @InjectMocks
    private AuthServiceImpl authService;

    private User sampleUser;

    @BeforeEach
    void setUp() {
        sampleUser = User.builder()
                .id(UUID.randomUUID())
                .email("alex@example.com")
                .password("encoded_password")
                .fullName("Alex Chen")
                .role(Role.ROLE_USER)
                .emailVerified(true)
                .build();
    }

    @Test
    @DisplayName("Registration creates an unverified account and does not issue a JWT")
    void testRegisterSuccess() {
        RegisterRequest request = RegisterRequest.builder()
                .fullName("Alex Chen")
                .email("alex@example.com")
                .password("Password123")
                .build();

        when(userRepository.existsByEmail("alex@example.com")).thenReturn(false);
        when(passwordEncoder.encode("Password123")).thenReturn("encoded_password");
        when(userRepository.save(any(User.class))).thenReturn(sampleUser);
        when(tokenService.createToken(any())).thenReturn("raw-token");
        when(emailService.sendVerificationEmail(anyString(), anyString())).thenReturn(true);

        RegisterResponse response = authService.register(request);

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        assertFalse(userCaptor.getValue().isEmailVerified(), "Newly registered user must default to emailVerified=false");

        assertNotNull(response);
        assertTrue(response.isVerificationRequired());
        assertTrue(response.isEmailSent());
        assertEquals("alex@example.com", response.getEmail());
        verify(tokenService).createToken(any());
        verify(emailService).sendVerificationEmail(eq("alex@example.com"), eq("raw-token"));
        verify(tokenProvider, never()).generateToken(any());
    }

    @Test
    @DisplayName("Registration with unconfigured mail still creates the account without claiming delivery")
    void testRegisterMailNotSent() {
        RegisterRequest request = RegisterRequest.builder()
                .fullName("Alex Chen")
                .email("alex@example.com")
                .password("Password123")
                .build();

        when(userRepository.existsByEmail("alex@example.com")).thenReturn(false);
        when(passwordEncoder.encode("Password123")).thenReturn("encoded_password");
        when(userRepository.save(any(User.class))).thenReturn(sampleUser);
        when(tokenService.createToken(any())).thenReturn("raw-token");
        when(emailService.sendVerificationEmail(anyString(), anyString())).thenReturn(false);

        RegisterResponse response = authService.register(request);

        assertTrue(response.isVerificationRequired());
        assertFalse(response.isEmailSent());
    }

    @Test
    @DisplayName("Should throw DuplicateResourceException if email is already taken")
    void testRegisterDuplicateEmail() {
        RegisterRequest request = RegisterRequest.builder()
                .fullName("Alex Chen")
                .email("alex@example.com")
                .password("Password123")
                .build();

        when(userRepository.existsByEmail("alex@example.com")).thenReturn(true);

        assertThrows(DuplicateResourceException.class, () -> authService.register(request));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    @DisplayName("Should authenticate a verified user and return a token")
    void testLoginSuccess() {
        LoginRequest request = LoginRequest.builder()
                .email("alex@example.com")
                .password("Password123")
                .build();

        UserPrincipal principal = UserPrincipal.create(sampleUser);
        Authentication auth = new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities());

        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(auth);
        when(userRepository.findById(sampleUser.getId())).thenReturn(Optional.of(sampleUser));
        when(tokenProvider.generateToken(auth)).thenReturn("mock_jwt_token");

        AuthResponse response = authService.login(request);

        assertNotNull(response);
        assertEquals("mock_jwt_token", response.getToken());
    }

    @Test
    @DisplayName("Login is denied for an unverified account")
    void testLoginUnverifiedDenied() {
        User unverified = User.builder()
                .id(UUID.randomUUID())
                .email("alex@example.com")
                .password("encoded_password")
                .fullName("Alex Chen")
                .role(Role.ROLE_USER)
                .emailVerified(false)
                .build();

        LoginRequest request = LoginRequest.builder()
                .email("alex@example.com")
                .password("Password123")
                .build();

        UserPrincipal principal = UserPrincipal.create(unverified);
        Authentication auth = new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities());

        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(auth);
        when(userRepository.findById(unverified.getId())).thenReturn(Optional.of(unverified));

        assertThrows(EmailNotVerifiedException.class, () -> authService.login(request));
        verify(tokenProvider, never()).generateToken(any());
    }

    @Test
    @DisplayName("Verifying a token marks the account verified")
    void testVerifyEmail() {
        UUID userId = UUID.randomUUID();
        User unverified = sampleUser;
        unverified.setEmailVerified(false);

        when(tokenService.verifyAndConsume("raw-token")).thenReturn(userId);
        when(userRepository.findById(userId)).thenReturn(Optional.of(unverified));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        authService.verifyEmail("raw-token");

        assertTrue(unverified.isEmailVerified());
        verify(userRepository).save(unverified);
    }

    @Test
    @DisplayName("Resend does nothing for an unknown email")
    void testResendUnknownEmail() {
        when(userRepository.findByEmail("nobody@example.com")).thenReturn(Optional.empty());

        authService.resendVerification("nobody@example.com");

        verify(tokenService, never()).createToken(any());
        verify(emailService, never()).sendVerificationEmail(anyString(), anyString());
    }
}