package com.inteliresearch.backend.repository;

import com.inteliresearch.backend.entity.Paper;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PaperRepository extends JpaRepository<Paper, Long> {

    Optional<Paper> findByUrl(String url);
}