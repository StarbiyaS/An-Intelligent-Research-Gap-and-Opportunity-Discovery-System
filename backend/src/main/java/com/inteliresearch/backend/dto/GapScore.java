package com.inteliresearch.backend.dto;

public class GapScore {

    private Double novelty;
    private Double impact;
    private Double feasibility;

    public Double getNovelty() {
        return novelty;
    }

    public void setNovelty(Double novelty) {
        this.novelty = novelty;
    }

    public Double getImpact() {
        return impact;
    }

    public void setImpact(Double impact) {
        this.impact = impact;
    }

    public Double getFeasibility() {
        return feasibility;
    }

    public void setFeasibility(Double feasibility) {
        this.feasibility = feasibility;
    }
}