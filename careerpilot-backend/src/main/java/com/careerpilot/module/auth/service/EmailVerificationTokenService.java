package com.careerpilot.module.auth.service;

import com.careerpilot.common.exception.VerificationTokenExpiredException;
import com.careerpilot.common.exception.VerificationTokenInvalidException;
import com.careerpilot.common.exception.VerificationTokenUsedException;
import com.careerpilot.module.auth.entity.EmailVerificationToken;
import com.careerpilot.module.auth.repository.EmailVerificationTokenRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class EmailVerificationTokenService {

    private static final int TOKEN_BYTES = 32;
    private static final long EXPIRY_HOURS = 1;
    private static final long RESEND_COOLDOWN_SECONDS = 60;

    private final EmailVerificationTokenRepository tokenRepository;
    private final SecureRandom secureRandom = new SecureRandom();

    @Transactional
    public String createToken(UUID userId) {
        invalidateActiveTokens(userId);

        String rawToken = generateRawToken();
        EmailVerificationToken token = EmailVerificationToken.builder()
                .userId(userId)
                .tokenHash(hash(rawToken))
                .expiresAt(LocalDateTime.now().plusHours(EXPIRY_HOURS))
                .build();
        tokenRepository.save(token);
        return rawToken;
    }

    @Transactional
    public UUID verifyAndConsume(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) {
            throw new VerificationTokenInvalidException("VERIFICATION_TOKEN_INVALID: Token is missing.");
        }
        String tokenHash = hash(rawToken);
        EmailVerificationToken token = tokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new VerificationTokenInvalidException("VERIFICATION_TOKEN_INVALID: Invalid token."));

        if (token.getUsedAt() != null) {
            throw new VerificationTokenUsedException("VERIFICATION_TOKEN_USED: Token has already been used.");
        }
        if (token.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new VerificationTokenExpiredException("VERIFICATION_TOKEN_EXPIRED: Token has expired.");
        }

        int updated = tokenRepository.markUsed(tokenHash, LocalDateTime.now());
        if (updated == 0) {
            throw new VerificationTokenUsedException("VERIFICATION_TOKEN_USED: Token has already been used.");
        }
        return token.getUserId();
    }

    @Transactional
    public void invalidateActiveTokens(UUID userId) {
        List<EmailVerificationToken> active = tokenRepository.findByUserIdAndUsedAtIsNull(userId);
        LocalDateTime now = LocalDateTime.now();
        for (EmailVerificationToken t : active) {
            t.setUsedAt(now);
        }
        tokenRepository.saveAll(active);
    }

    public boolean isWithinResendCooldown(UUID userId) {
        Optional<EmailVerificationToken> latest = tokenRepository.findFirstByUserIdOrderByCreatedAtDesc(userId);
        return latest.map(t -> t.getCreatedAt().isAfter(LocalDateTime.now().minusSeconds(RESEND_COOLDOWN_SECONDS)))
                .orElse(false);
    }

    private String generateRawToken() {
        byte[] bytes = new byte[TOKEN_BYTES];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String hash(String raw) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] out = digest.digest(raw.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(out.length * 2);
            for (byte b : out) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (Exception e) {
            throw new IllegalStateException("SHA-256 not available", e);
        }
    }
}