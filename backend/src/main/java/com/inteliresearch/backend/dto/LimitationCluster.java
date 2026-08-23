package com.inteliresearch.backend.dto;

import java.util.List;

public class LimitationCluster {

    private String category;
    private List<Long> paperIds;

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public List<Long> getPaperIds() {
        return paperIds;
    }

    public void setPaperIds(List<Long> paperIds) {
        this.paperIds = paperIds;
    }
}