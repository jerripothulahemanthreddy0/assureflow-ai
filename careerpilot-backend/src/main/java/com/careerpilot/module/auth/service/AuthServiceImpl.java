package com.careerpilot.module.auth.service;

import com.careerpilot.common.exception.DuplicateResourceException;
import com.careerpilot.common.exception.EmailNotVerifiedException;
import com.careerpilot.common.exception.ResourceNotFoundException;
import com.careerpilot.module.auth.dto.AuthResponse;
import com.careerpilot.module.auth.dto.LoginRequest;
import com.careerpilot.module.auth.dto.RegisterRequest;
import com.careerpilot.module.auth.dto.RegisterResponse;
import com.careerpilot.module.user.entity.Role;
import com.careerpilot.module.user.entity.User;
import com.careerpilot.module.user.repository.UserRepository;
import com.careerpilot.security.JwtTokenProvider;
import com.careerpilot.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final EmailVerificationTokenService tokenService;
    private final EmailService emailService;

    @Override
    @Transactional
    public RegisterResponse register(RegisterRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new DuplicateResourceException("An account with email " + request.getEmail() + " already exists.");
        }

        User user = User.builder()
                .email(normalizedEmail)
                .password(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName().trim())
                .headline(request.getHeadline())
                .phone(request.getPhone())
                .role(Role.ROLE_USER)
                .emailVerified(false)
                .build();

        User savedUser = userRepository.save(user);

        String rawToken = tokenService.createToken(savedUser.getId());
        boolean emailSent = emailService.sendVerificationEmail(savedUser.getEmail(), rawToken);
        if (!emailSent) {
            log.warn("Verification email not delivered for {}. Account remains unverified; a resend can be requested.", normalizedEmail);
        }

        return RegisterResponse.builder()
                .message("Registration successful. Please verify your email to activate your account.")
                .email(savedUser.getEmail())
                .verificationRequired(true)
                .emailSent(emailSent)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        normalizedEmail,
                        request.getPassword()
                )
        );

        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();

        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        if (!user.isEmailVerified()) {
            throw new EmailNotVerifiedException("EMAIL_NOT_VERIFIED: Please verify your email before logging in.");
        }

        String token = tokenProvider.generateToken(authentication);

        return AuthResponse.builder()
                .token(token)
                .id(principal.getId())
                .email(principal.getEmail())
                .fullName(principal.getFullName())
                .role(principal.getAuthorities().iterator().next().getAuthority())
                .build();
    }

    @Override
    @Transactional
    public void verifyEmail(String token) {
        UUID userId = tokenService.verifyAndConsume(token);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        user.setEmailVerified(true);
        userRepository.save(user);
    }

    @Override
    @Transactional
    public void resendVerification(String email) {
        String normalizedEmail = email == null ? "" : email.trim().toLowerCase();
        if (normalizedEmail.isEmpty()) {
            return;
        }
        Optional<User> existing = userRepository.findByEmail(normalizedEmail);
        if (existing.isEmpty() || existing.get().isEmailVerified()) {
            return;
        }
        User user = existing.get();
        if (tokenService.isWithinResendCooldown(user.getId())) {
            return;
        }
        String rawToken = tokenService.createToken(user.getId());
        emailService.sendVerificationEmail(user.getEmail(), rawToken);
    }
}