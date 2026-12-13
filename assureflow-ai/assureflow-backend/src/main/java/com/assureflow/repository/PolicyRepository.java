package com.assureflow.repository;

import com.assureflow.entity.PolicyDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PolicyRepository extends JpaRepository<PolicyDocument, Long> {

    List<PolicyDocument> findAllByOrderByUploadedAtDesc();
}
