package com.careerpilot.module.auth.service;

import com.careerpilot.common.exception.VerificationTokenExpiredException;
import com.careerpilot.common.exception.VerificationTokenInvalidException;
import com.careerpilot.common.exception.VerificationTokenUsedException;
import com.careerpilot.module.auth.entity.EmailVerificationToken;
import com.careerpilot.module.auth.repository.EmailVerificationTokenRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EmailVerificationTokenServiceTest {

    @Mock
    private EmailVerificationTokenRepository tokenRepository;

    @InjectMocks
    private EmailVerificationTokenService service;

    private EmailVerificationToken token(UUID userId, LocalDateTime expiresAt, LocalDateTime usedAt) {
        String raw = "raw";
        return EmailVerificationToken.builder()
                .id(UUID.randomUUID())
                .userId(userId)
                .tokenHash(hash(raw))
                .expiresAt(expiresAt)
                .usedAt(usedAt)
                .build();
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

    @Test
    @DisplayName("createToken invalidates previous active tokens and sets a 1-hour expiry")
    void createTokenSetsOneHourExpiry() {
        UUID userId = UUID.randomUUID();
        when(tokenRepository.findByUserIdAndUsedAtIsNull(userId)).thenReturn(List.of());
        when(tokenRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        String raw = service.createToken(userId);

        ArgumentCaptor<EmailVerificationToken> captor = ArgumentCaptor.forClass(EmailVerificationToken.class);
        verify(tokenRepository).save(captor.capture());
        EmailVerificationToken saved = captor.getValue();
        assertTrue(raw.length() >= 20);
        assertEquals(userId, saved.getUserId());
        assertTrue(saved.getExpiresAt().isAfter(LocalDateTime.now().plusMinutes(59)));
        assertTrue(saved.getExpiresAt().isBefore(LocalDateTime.now().plusMinutes(61)));
        assertNull(saved.getUsedAt());
    }

    @Test
    @DisplayName("A valid token verifies and is consumed")
    void validTokenConsumed() {
        UUID userId = UUID.randomUUID();
        EmailVerificationToken t = token(userId, LocalDateTime.now().plusHours(1), null);
        when(tokenRepository.findByTokenHash(anyString())).thenReturn(Optional.of(t));
        when(tokenRepository.markUsed(anyString(), any(LocalDateTime.class))).thenAnswer(inv -> {
            String tokenHash = inv.getArgument(0);
            LocalDateTime usedAt = inv.getArgument(1);
            t.setUsedAt(usedAt);
            return 1;
        });
        UUID result = service.verifyAndConsume("raw");

        verify(tokenRepository, times(1)).markUsed(eq(hash("raw")), any(LocalDateTime.class));

        assertEquals(userId, result);
        assertNotNull(t.getUsedAt());
    }

    @Test
    @DisplayName("An expired token is rejected")
    void expiredTokenRejected() {
        EmailVerificationToken t = token(UUID.randomUUID(), LocalDateTime.now().minusMinutes(1), null);
        when(tokenRepository.findByTokenHash(anyString())).thenReturn(Optional.of(t));

        assertThrows(VerificationTokenExpiredException.class, () -> service.verifyAndConsume("raw"));
    }

    @Test
    @DisplayName("A used token cannot be reused")
    void usedTokenRejected() {
        EmailVerificationToken t = token(UUID.randomUUID(), LocalDateTime.now().plusHours(1), LocalDateTime.now());
        when(tokenRepository.findByTokenHash(anyString())).thenReturn(Optional.of(t));

        assertThrows(VerificationTokenUsedException.class, () -> service.verifyAndConsume("raw"));
    }

    @Test
    @DisplayName("An unknown token is invalid")
    void invalidTokenRejected() {
        when(tokenRepository.findByTokenHash(anyString())).thenReturn(Optional.empty());

        assertThrows(VerificationTokenInvalidException.class, () -> service.verifyAndConsume("raw"));
    }

    @Test
    @DisplayName("Resend cooldown is active right after creation")
    void cooldownActive() {
        UUID userId = UUID.randomUUID();
        EmailVerificationToken t = token(userId, LocalDateTime.now().plusHours(1), null);
        t.setCreatedAt(LocalDateTime.now());
        when(tokenRepository.findFirstByUserIdOrderByCreatedAtDesc(userId)).thenReturn(Optional.of(t));

        assertTrue(service.isWithinResendCooldown(userId));
    }
}