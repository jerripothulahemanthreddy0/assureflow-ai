package com.careerpilot.module.user.service;

import com.careerpilot.common.exception.DuplicateResourceException;
import com.careerpilot.common.exception.ResourceNotFoundException;
import com.careerpilot.module.user.dto.CreateRecruiterRequest;
import com.careerpilot.module.user.dto.UserDto;
import com.careerpilot.module.user.entity.Role;
import com.careerpilot.module.user.entity.User;
import com.careerpilot.module.user.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminRecruiterServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private AdminRecruiterServiceImpl service;

    @Test
    @DisplayName("Creates a new recruiter with ROLE_RECRUITER and encoded password")
    void createsNewRecruiter() {
        CreateRecruiterRequest request = CreateRecruiterRequest.builder()
                .fullName("Rita Recruiter")
                .email("rita@example.com")
                .password("secret123")
                .build();

        when(userRepository.existsByEmail("rita@example.com")).thenReturn(false);
        when(passwordEncoder.encode("secret123")).thenReturn("encoded");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(UUID.randomUUID());
            return u;
        });

        UserDto dto = service.createOrPromote(request);

        assertEquals(Role.ROLE_RECRUITER, dto.getRole());
        assertEquals("rita@example.com", dto.getEmail());
        verify(passwordEncoder).encode("secret123");
    }

    @Test
    @DisplayName("Promotes an existing user to ROLE_RECRUITER preserving account data")
    void promotesExistingUser() {
        UUID userId = UUID.randomUUID();
        User existing = User.builder()
                .id(userId)
                .email("existing@example.com")
                .fullName("Existing User")
                .password("original-encoded")
                .role(Role.ROLE_USER)
                .build();

        when(userRepository.findById(userId)).thenReturn(Optional.of(existing));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        CreateRecruiterRequest request = CreateRecruiterRequest.builder().userId(userId).build();
        UserDto dto = service.createOrPromote(request);

        assertEquals(Role.ROLE_RECRUITER, dto.getRole());
        assertEquals("existing@example.com", dto.getEmail());
        verify(passwordEncoder, never()).encode(anyString());
    }

    @Test
    @DisplayName("Rejects duplicate email when creating a new recruiter")
    void rejectsDuplicateEmail() {
        CreateRecruiterRequest request = CreateRecruiterRequest.builder()
                .fullName("Dup")
                .email("dup@example.com")
                .password("secret123")
                .build();
        when(userRepository.existsByEmail("dup@example.com")).thenReturn(true);

        assertThrows(DuplicateResourceException.class, () -> service.createOrPromote(request));
        verify(userRepository, never()).save(any());
    }

    @Test
    @DisplayName("Rejects promotion of a non-existent user")
    void rejectsUnknownUser() {
        UUID userId = UUID.randomUUID();
        when(userRepository.findById(userId)).thenReturn(Optional.empty());

        CreateRecruiterRequest request = CreateRecruiterRequest.builder().userId(userId).build();
        assertThrows(ResourceNotFoundException.class, () -> service.createOrPromote(request));
    }
}