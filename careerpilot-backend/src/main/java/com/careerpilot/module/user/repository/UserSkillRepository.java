package com.careerpilot.module.user.repository;

import com.careerpilot.module.user.entity.UserSkill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserSkillRepository extends JpaRepository<UserSkill, UUID> {
    List<UserSkill> findByUserId(UUID userId);
    Optional<UserSkill> findByIdAndUserId(UUID id, UUID userId);
    boolean existsByUserIdAndSkillNameIgnoreCase(UUID userId, String skillName);
}
