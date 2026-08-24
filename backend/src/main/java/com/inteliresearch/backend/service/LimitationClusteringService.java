package com.inteliresearch.backend.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.inteliresearch.backend.dto.GeminiRequest;
import com.inteliresearch.backend.dto.GeminiResponse;
import com.inteliresearch.backend.dto.LimitationCluster;
import com.inteliresearch.backend.entity.Limitation;
import com.inteliresearch.backend.entity.Paper;
import com.inteliresearch.backend.entity.ResearchGap;
import com.inteliresearch.backend.repository.LimitationRepository;
import com.inteliresearch.backend.repository.PaperRepository;
import com.inteliresearch.backend.repository.ResearchGapRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.List;

@Service
public class LimitationClusteringService {

    @Autowired
    private PaperRepository paperRepository;

    @Autowired
    private LimitationRepository limitationRepository;

    @Autowired
    private ResearchGapRepository researchGapRepository;

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    private final RestClient restClient = RestClient.create();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public List<LimitationCluster> clusterLimitationsForTopic(String topic) {

        List<Paper> papers = paperRepository.findAll().stream()
                .filter(p -> topic.equalsIgnoreCase(p.getTopic()))
                .toList();

        if (papers.isEmpty()) {
            return new ArrayList<>();
        }

        StringBuilder limitationListText = new StringBuilder();
        for (Paper paper : papers) {
            List<Limitation> limitations = limitationRepository.findByPaperId(paper.getId());
            for (Limitation lim : limitations) {
                limitationListText.append("[paper ").append(paper.getId()).append("] ")
                        .append(lim.getLimitationText()).append("\n");
            }
        }

        if (limitationListText.isEmpty()) {
            return new ArrayList<>();
        }

        String prompt = """
                You are analyzing a list of limitation statements extracted from research papers.
                Each line is prefixed with the paper ID it came from, like "[paper 3] some limitation text".

                Group similar limitations into common themes/categories. Only group limitations
                that genuinely describe the same underlying issue, even if phrased differently.

                Return ONLY valid JSON, in exactly this format, with no other text before or after it:
                [
                  { "category": "short category name", "paperIds": [1, 2, 3] }
                ]

                Limitations:
                %s
                """.formatted(limitationListText.toString());

        GeminiRequest request = new GeminiRequest(prompt);

        GeminiResponse response = restClient.post()
                .uri("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent")
                .header("x-goog-api-key", geminiApiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .body(request)
                .retrieve()
                .body(GeminiResponse.class);

        List<LimitationCluster> clusters = new ArrayList<>();

        if (response != null && response.getCandidates() != null && !response.getCandidates().isEmpty()) {
            String rawText = response.getCandidates().get(0).getContent().getParts().get(0).getText();

            String cleaned = rawText.trim()
                    .replaceAll("^```json", "")
                    .replaceAll("^```", "")
                    .replaceAll("```$", "")
                    .trim();

            try {
                LimitationCluster[] parsed = objectMapper.readValue(cleaned, LimitationCluster[].class);
                for (LimitationCluster c : parsed) {
                    clusters.add(c);
                }
            } catch (Exception e) {
                System.out.println("Failed to parse clustering response: " + e.getMessage());
                System.out.println("Raw response was: " + rawText);
                return clusters;
            }
        }

        saveClustersAsResearchGaps(topic, clusters, papers);

        return clusters;
    }

    private void saveClustersAsResearchGaps(String topic, List<LimitationCluster> clusters, List<Paper> allTopicPapers) {

        List<ResearchGap> existingGaps = researchGapRepository.findByTopic(topic);
        researchGapRepository.deleteAll(existingGaps);

        for (LimitationCluster cluster : clusters) {
            List<Paper> supportingPapers = new ArrayList<>();

            for (Long paperId : cluster.getPaperIds()) {
                for (Paper paper : allTopicPapers) {
                    if (paper.getId().equals(paperId)) {
                        supportingPapers.add(paper);
                        break;
                    }
                }
            }

            ResearchGap gap = new ResearchGap();
            gap.setTopic(topic);
            gap.setDescription(cluster.getCategory());
            gap.setEvidenceCount(supportingPapers.size());
            gap.setSupportingPapers(supportingPapers);

            researchGapRepository.save(gap);
        }
    }
}