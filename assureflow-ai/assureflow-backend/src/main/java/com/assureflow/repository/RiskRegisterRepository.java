package com.assureflow.repository;

import com.assureflow.entity.RiskRegisterItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RiskRegisterRepository extends JpaRepository<RiskRegisterItem, Long> {
}
