package com.inteliresearch.backend.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.inteliresearch.backend.dto.GapScore;
import com.inteliresearch.backend.dto.GeminiRequest;
import com.inteliresearch.backend.dto.GeminiResponse;
import com.inteliresearch.backend.entity.ResearchGap;
import com.inteliresearch.backend.repository.ResearchGapRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.List;

@Service
public class OpportunityScoringService {

    @Autowired
    private ResearchGapRepository researchGapRepository;

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    private final RestClient restClient = RestClient.create();
    private final ObjectMapper objectMapper = new ObjectMapper();

    // Weights for the overall score — adjust if you want evidence to matter more/less
    private static final double EVIDENCE_WEIGHT = 0.30;
    private static final double NOVELTY_WEIGHT = 0.25;
    private static final double IMPACT_WEIGHT = 0.25;
    private static final double FEASIBILITY_WEIGHT = 0.20;

    public List<ResearchGap> scoreGapsForTopic(String topic) {
        List<ResearchGap> gaps = researchGapRepository.findByTopic(topic);
        List<ResearchGap> scoredGaps = new ArrayList<>();

        for (ResearchGap gap : gaps) {
            try {
                scoreGap(gap);
                scoredGaps.add(researchGapRepository.save(gap));
            } catch (Exception e) {
                System.out.println("Skipping scoring for gap id " + gap.getId() + " due to error: " + e.getMessage());
            }

            try {
                Thread.sleep(5000);  // Gemini free tier allows only 15 requests/minute
            } catch (InterruptedException ignored) {
            }
        }

        return scoredGaps;
    }

    private void scoreGap(ResearchGap gap) {
        // Evidence score: derived directly from evidenceCount, no LLM needed.
        // Scale: 1 paper -> 3.0, 2-3 papers -> 5.0-6.0, 5+ papers -> capped at 10.0
        int count = gap.getEvidenceCount() != null ? gap.getEvidenceCount() : 0;
        double evidenceScore = Math.min(10.0, 2.0 + (count * 1.6));
        gap.setEvidenceScore(evidenceScore);

        String prompt = """
                You are evaluating a research gap identified from a cluster of recurring limitations
                across %d research paper(s) on the topic "%s".

                Research gap description:
                "%s"

                Rate this research gap on three dimensions, each on a scale of 1 to 10:
                - novelty: how distinct or underexplored this gap appears to be
                - impact: how significant addressing this gap would be for the field
                - feasibility: how tractable this gap looks for follow-up research, based on what the description implies

                Return ONLY valid JSON, in exactly this format, with no other text before or after it:
                { "novelty": 0, "impact": 0, "feasibility": 0 }
                """.formatted(count, gap.getTopic(), gap.getDescription());

        GeminiRequest request = new GeminiRequest(prompt);

        GeminiResponse response = restClient.post()
                .uri("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent")
                .header("x-goog-api-key", geminiApiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .body(request)
                .retrieve()
                .body(GeminiResponse.class);

        if (response == null || response.getCandidates() == null || response.getCandidates().isEmpty()) {
            throw new RuntimeException("Empty response from Gemini while scoring gap id " + gap.getId());
        }

        String rawText = response.getCandidates().get(0).getContent().getParts().get(0).getText();

        String cleaned = rawText.trim()
                .replaceAll("^```json", "")
                .replaceAll("^```", "")
                .replaceAll("```$", "")
                .trim();

        GapScore score;
        try {
            score = objectMapper.readValue(cleaned, GapScore.class);
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse score JSON for gap id " + gap.getId() + ": " + rawText, e);
        }

        gap.setNoveltyScore(score.getNovelty());
        gap.setImpactScore(score.getImpact());
        gap.setFeasibilityScore(score.getFeasibility());

        double overall = (evidenceScore * EVIDENCE_WEIGHT)
                + (score.getNovelty() * NOVELTY_WEIGHT)
                + (score.getImpact() * IMPACT_WEIGHT)
                + (score.getFeasibility() * FEASIBILITY_WEIGHT);

        gap.setOverallScore(Math.round(overall * 10.0) / 10.0);
    }
}