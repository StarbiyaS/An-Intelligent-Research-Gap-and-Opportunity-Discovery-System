package com.inteliresearch.backend.service;

import com.inteliresearch.backend.dto.GeminiRequest;
import com.inteliresearch.backend.dto.GeminiResponse;
import com.inteliresearch.backend.entity.Paper;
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
public class GapExplanationService {

    @Autowired
    private ResearchGapRepository researchGapRepository;

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    private final RestClient restClient = RestClient.create();

    public List<ResearchGap> explainGapsForTopic(String topic) {
        List<ResearchGap> gaps = researchGapRepository.findByTopic(topic);
        List<ResearchGap> explainedGaps = new ArrayList<>();

        for (ResearchGap gap : gaps) {
            try {
                explainGap(gap);
                explainedGaps.add(researchGapRepository.save(gap));
            } catch (Exception e) {
                System.out.println("Skipping explanation for gap id " + gap.getId() + " due to error: " + e.getMessage());
            }

            try {
                Thread.sleep(5000);  // Gemini free tier allows only 15 requests/minute
            } catch (InterruptedException ignored) {
            }
        }

        return explainedGaps;
    }

    private void explainGap(ResearchGap gap) {
        StringBuilder paperContext = new StringBuilder();
        if (gap.getSupportingPapers() != null) {
            for (Paper paper : gap.getSupportingPapers()) {
                paperContext.append("- \"").append(paper.getTitle()).append("\" (")
                        .append(paper.getAuthors()).append(", ").append(paper.getYear()).append(")\n");
            }
        }

        String prompt = """
                You are writing a short research-opportunity explanation for a student deciding
                on a project direction, based on a research gap identified from real papers.

                Research gap: "%s"
                Topic: %s
                Evidence: %d supporting paper(s)
                Scores (1-10): Novelty %.1f, Impact %.1f, Feasibility %.1f

                Supporting papers:
                %s

                Write a short, evidence-grounded explanation (3-5 sentences) covering:
                1. Why this gap exists, based only on the papers listed above
                2. Why it matters (tie to the impact/novelty scores)
                3. One concrete, feasible project direction a student could pursue to address it

                Do not invent facts not supported by the papers. Do not use bullet points.
                Return ONLY the explanation text, no headings, no JSON, no extra commentary.
                """.formatted(
                gap.getDescription(),
                gap.getTopic(),
                gap.getEvidenceCount() != null ? gap.getEvidenceCount() : 0,
                gap.getNoveltyScore() != null ? gap.getNoveltyScore() : 0.0,
                gap.getImpactScore() != null ? gap.getImpactScore() : 0.0,
                gap.getFeasibilityScore() != null ? gap.getFeasibilityScore() : 0.0,
                paperContext.toString()
        );

        GeminiRequest request = new GeminiRequest(prompt);

        GeminiResponse response = restClient.post()
                .uri("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent")
                .header("x-goog-api-key", geminiApiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .body(request)
                .retrieve()
                .body(GeminiResponse.class);

        if (response == null || response.getCandidates() == null || response.getCandidates().isEmpty()) {
            throw new RuntimeException("Empty response from Gemini while explaining gap id " + gap.getId());
        }

        String rawText = response.getCandidates().get(0).getContent().getParts().get(0).getText();
        gap.setExplanation(rawText.trim());
    }
}