package com.careerpilot.security;

import com.careerpilot.module.user.entity.Role;
import com.careerpilot.module.user.entity.User;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class JwtTokenProviderTest {

    private static final String STRONG_SECRET = "test-jwt-secret-key-that-is-long-enough-1234567890abcdef";

    @Test
    @DisplayName("Should reject JWT secret shorter than 256 bits")
    void shouldRejectWeakSecret() {
        IllegalStateException exception = assertThrows(IllegalStateException.class,
                () -> new JwtTokenProvider("short", 86400000L));
        assertNotNull(exception);
    }

    @Test
    @DisplayName("Should generate and validate JWT for an authenticated user")
    void shouldGenerateAndValidateToken() {
        JwtTokenProvider tokenProvider = new JwtTokenProvider(STRONG_SECRET, 86400000L);

        User user = User.builder()
                .id(UUID.randomUUID())
                .email("alex@example.com")
                .password("encoded_password")
                .fullName("Alex Chen")
                .role(Role.ROLE_USER)
                .build();

        UserPrincipal principal = UserPrincipal.create(user);
        Authentication authentication = new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities());
        String token = tokenProvider.generateToken(authentication);

        assertNotNull(token);
        UUID userIdFromToken = tokenProvider.getUserIdFromToken(token);
        assertEquals(user.getId(), userIdFromToken);
        assertTrue(tokenProvider.validateToken(token));
        assertFalse(tokenProvider.validateToken("invalid.token.value"));
    }
}
