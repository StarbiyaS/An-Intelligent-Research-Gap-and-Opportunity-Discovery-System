package com.inteliresearch.backend.entity;

import jakarta.persistence.*;
import java.util.List;

@Entity
@Table(name = "research_gaps")
public class ResearchGap {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String topic;

    @Column(columnDefinition = "TEXT")
    private String description;

    private Integer evidenceCount;

    @ManyToMany
    @JoinTable(
            name = "research_gap_papers",
            joinColumns = @JoinColumn(name = "research_gap_id"),
            inverseJoinColumns = @JoinColumn(name = "paper_id")
    )
    private List<Paper> supportingPapers;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTopic() {
        return topic;
    }

    public void setTopic(String topic) {
        this.topic = topic;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Integer getEvidenceCount() {
        return evidenceCount;
    }

    public void setEvidenceCount(Integer evidenceCount) {
        this.evidenceCount = evidenceCount;
    }

    public List<Paper> getSupportingPapers() {
        return supportingPapers;
    }

    public void setSupportingPapers(List<Paper> supportingPapers) {
        this.supportingPapers = supportingPapers;
    }
}