package com.careerpilot.module.user.service;

import com.careerpilot.common.exception.DuplicateResourceException;
import com.careerpilot.common.exception.ResourceNotFoundException;
import com.careerpilot.module.user.dto.CreateRecruiterRequest;
import com.careerpilot.module.user.dto.UserDto;
import com.careerpilot.module.user.entity.Role;
import com.careerpilot.module.user.entity.User;
import com.careerpilot.module.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminRecruiterServiceImpl implements AdminRecruiterService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public UserDto createOrPromote(CreateRecruiterRequest request) {
        if (request.getUserId() != null) {
            User user = userRepository.findById(request.getUserId())
                    .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + request.getUserId()));
            user.setRole(Role.ROLE_RECRUITER);
            return UserDto.from(userRepository.save(user));
        }

        if (request.getFullName() == null || request.getEmail() == null || request.getPassword() == null) {
            throw new IllegalArgumentException("Full name, email and password are required to create a new recruiter.");
        }

        String email = request.getEmail().toLowerCase().trim();
        if (userRepository.existsByEmail(email)) {
            throw new DuplicateResourceException("Email already registered: " + email);
        }

        User recruiter = User.builder()
                .fullName(request.getFullName().trim())
                .email(email)
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.ROLE_RECRUITER)
                .build();

        return UserDto.from(userRepository.save(recruiter));
    }
}