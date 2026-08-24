package com.inteliresearch.backend.controller;

import com.inteliresearch.backend.dto.LimitationCluster;
import com.inteliresearch.backend.entity.Limitation;
import com.inteliresearch.backend.entity.Paper;
import com.inteliresearch.backend.entity.ResearchGap;
import com.inteliresearch.backend.repository.PaperRepository;
import com.inteliresearch.backend.repository.ResearchGapRepository;
import com.inteliresearch.backend.service.ArxivSearchService;
import com.inteliresearch.backend.service.LimitationClusteringService;
import com.inteliresearch.backend.service.LimitationExtractionService;
import com.inteliresearch.backend.service.OpportunityScoringService;
import com.inteliresearch.backend.service.PaperSearchService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.inteliresearch.backend.service.GapExplanationService;

import java.util.List;

@RestController
@RequestMapping("/api/papers")
public class PaperController {

    @Autowired
    private PaperRepository paperRepository;

    @Autowired
    private PaperSearchService paperSearchService;

    @Autowired
    private ArxivSearchService arxivSearchService;

    @Autowired
    private LimitationExtractionService limitationExtractionService;

    @Autowired
    private LimitationClusteringService limitationClusteringService;

    @Autowired
    private ResearchGapRepository researchGapRepository;

    @Autowired
    private OpportunityScoringService opportunityScoringService;

    @Autowired
    private GapExplanationService gapExplanationService;

    @PostMapping
    public Paper createPaper(@RequestBody Paper paper) {
        return paperRepository.save(paper);
    }

    @GetMapping
    public List<Paper> getAllPapers() {
        return paperRepository.findAll();
    }

    @GetMapping("/search")
    public List<Paper> searchPapers(@RequestParam String topic) {
        return paperSearchService.searchAndSavePapers(topic);
    }

    @GetMapping("/search/arxiv")
    public List<Paper> searchArxivPapers(@RequestParam String topic) {
        return arxivSearchService.searchAndSavePapers(topic);
    }

    @PostMapping("/{id}/extract-limitations")
    public List<Limitation> extractLimitations(@PathVariable Long id) {
        Paper paper = paperRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Paper not found with id: " + id));
        return limitationExtractionService.extractLimitations(paper);
    }

    @PostMapping("/{id}/extract-limitations-llm")
    public List<Limitation> extractLimitationsLLM(@PathVariable Long id) {
        Paper paper = paperRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Paper not found with id: " + id));
        return limitationExtractionService.extractLimitationsWithLLM(paper);
    }

    @PostMapping("/extract-all-limitations")
    public List<Limitation> extractAllLimitations() {
        List<Paper> allPapers = paperRepository.findAll();
        return limitationExtractionService.extractLimitationsForAllPapers(allPapers);
    }

    @GetMapping("/cluster-limitations")
    public List<LimitationCluster> clusterLimitations(@RequestParam String topic) {
        return limitationClusteringService.clusterLimitationsForTopic(topic);
    }

    @GetMapping("/research-gaps")
    public List<ResearchGap> getResearchGaps(@RequestParam String topic) {
        return researchGapRepository.findByTopic(topic);
    }

    @PostMapping("/score-gaps")
    public List<ResearchGap> scoreGaps(@RequestParam String topic) {
        return opportunityScoringService.scoreGapsForTopic(topic);
    }
    @PostMapping("/explain-gaps")
    public List<ResearchGap> explainGaps(@RequestParam String topic) {
        return gapExplanationService.explainGapsForTopic(topic);
    }
    @PostMapping("/full-pipeline")
    public List<ResearchGap> runFullPipeline(@RequestParam String topic) {

        // Step 1: Retrieve papers from arXiv only (Semantic Scholar has a strict rate limit)
        arxivSearchService.searchAndSavePapers(topic);

        // Step 2: Extract limitations (skips already-processed papers automatically)
        List<Paper> allPapers = paperRepository.findAll();
        limitationExtractionService.extractLimitationsForAllPapers(allPapers);

        // Step 3: Cluster limitations into research gaps
        limitationClusteringService.clusterLimitationsForTopic(topic);

        // Step 4: Score the gaps
        opportunityScoringService.scoreGapsForTopic(topic);

        // Step 5: Generate explanations
        gapExplanationService.explainGapsForTopic(topic);

        // Step 6: Return the final, complete result
        return researchGapRepository.findByTopic(topic);
    }
}