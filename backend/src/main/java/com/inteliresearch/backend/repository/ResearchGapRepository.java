package com.inteliresearch.backend.repository;

import com.inteliresearch.backend.entity.ResearchGap;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ResearchGapRepository extends JpaRepository<ResearchGap, Long> {

    List<ResearchGap> findByTopic(String topic);
}