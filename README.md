# An-Intelligent-Research-Gap-and-Opportunity-Discovery-System
# InteliResearch AI
 

Given a research topic, the system retrieves papers, extracts the limitations their authors state, groups recurring limitations into research gaps, scores each gap, generates an evidence-grounded explanation, and produces a ranked PDF report.
 
---
 
## Table of contents
1. [Problem and motivation](#problem-and-motivation)
2. [What the system does](#what-the-system-does)
3. [Architecture and pipeline](#architecture-and-pipeline)
4. [Scoring methodology](#scoring-methodology)
5. [Data model](#data-model)
6. [Tech stack](#tech-stack)
7. [Repository structure](#repository-structure)
8. [Setup and running](#setup-and-running)
9. [API reference](#api-reference)
10. [PDF report](#pdf-report)
11. [Frontend](#frontend)
12. [Design decisions](#design-decisions)
13. [Testing and results](#testing-and-results)
14. [Known issues and limitations](#known-issues-and-limitations)
15. [Related tools](#related-tools)
16. [Future work](#future-work)
17. [Team](#team)
 
---
 
## Problem and motivation
 
Students and early researchers spend days reading and comparing papers just to learn what is already studied and what is still open. This project automates that first step. Instead of reading 20-30 papers, the user gets a ranked shortlist of recurring, evidence-backed gaps, each linked to the papers that support it.
 
The system supports a decision and does not make one. It narrows the options and shows its reasoning. The researcher still chooses, based on their own skills, interests and constraints.
 
## What the system does
 
1. **Retrieves papers** for a topic from arXiv and Semantic Scholar.
2. **Extracts stated limitations** from each abstract, using keyword matching and a Gemini LLM.
3. **Clusters limitations** across papers into themes (research gaps), recording which papers support each theme.
4. **Scores each gap** on Evidence, Novelty, Impact and Feasibility, and computes an overall score.
5. **Explains each gap** in a short paragraph grounded in the supporting papers, with a suggested project direction.
6. **Outputs** ranked JSON through a REST API and a downloadable PDF report.
 
## Architecture and pipeline
 
```
 React dashboard (Vite + Tailwind + Chart.js)
            |  REST / JSON
            v
 Spring Boot backend (PaperController)
            |
   +--------+-------------------------------------------+
   |        |                                           |
 PaperSearchService / ArxivSearchService      Gemini API (LLM)
   |  (Semantic Scholar JSON, arXiv XML)         ^   ^   ^   ^
   v                                             |   |   |   |
 papers --> LimitationExtractionService ---------+   |   |   |
 limitations --> LimitationClusteringService --------+   |   |
 research_gaps --> OpportunityScoringService ------------+   |
 research_gaps --> GapExplanationService --------------------+
            |
            v
 ReportGenerationService (OpenPDF) --> PDF report
            |
        MySQL (JPA/Hibernate)
```
 
Each stage reads from and writes to MySQL, so stages can be re-run independently and results are not recomputed unnecessarily.
 
| Service | Responsibility |
|---|---|
| `PaperSearchService` | Queries Semantic Scholar, with retry logic for rate limits, and saves papers |
| `ArxivSearchService` | Queries arXiv (XML/Atom), builds an AND-joined search query, and saves papers |
| `LimitationExtractionService` | Keyword-based and LLM-based limitation extraction. Skips papers that already have saved limitations |
| `LimitationClusteringService` | Sends all limitations for a topic to the LLM in one prompt, gets back JSON clusters, and saves them as `ResearchGap` rows |
| `OpportunityScoringService` | Computes the evidence score in Java, gets LLM ratings for novelty, impact and feasibility, and computes the weighted overall score |
| `GapExplanationService` | Generates an evidence-grounded explanation for each gap |
| `GapMergeService` | Merges near-duplicate gaps that come from the same paper |
| `ReportGenerationService` | Builds the PDF report with OpenPDF |
 
## Scoring methodology
 
| Score | Source | Details |
|---|---|---|
| **Evidence** | Java, no LLM | `min(10, 2 + 1.6 x number of distinct supporting papers)` |
| **Novelty** | LLM | 1-10, how underexplored the gap appears |
| **Impact** | LLM | 1-10, how significant addressing it would be |
| **Feasibility** | LLM | 1-10, how tractable it looks for follow-up work |
| **Overall** | Java | `0.30 x Evidence + 0.25 x Novelty + 0.25 x Impact + 0.20 x Feasibility` |
 
The LLM never produces the final ranking. It judges the three qualitative dimensions and returns strict JSON. The evidence score and the weighted formula are computed in plain Java, so every ranking can be explained and recomputed.
 
## Data model
 
**Paper**: `id`, `title`, `authors` (TEXT), `abstractText`, `year`, `source` (arXiv or Semantic Scholar), `url`, `topic`
 
**Limitation**: `id`, `limitationText`, `category`, `paper` (many-to-one)
 
**ResearchGap**: `id`, `topic`, `description`, `evidenceCount`, `evidenceScore`, `noveltyScore`, `impactScore`, `feasibilityScore`, `overallScore`, `explanation` (TEXT), `supportingPapers` (many-to-many with `Paper` through the `research_gap_papers` join table)
 
## Tech stack
 
| Layer | Technology |
|---|---|
| Language / framework | Java 21, Spring Boot 4.1.0 |
| Persistence | Spring Data JPA / Hibernate, MySQL 8 |
| Build | Maven |
| HTTP client | Spring RestClient |
| Parsing | Jackson (JSON, plus `jackson-dataformat-xml`), JAXB annotations for arXiv XML |
| LLM | Google Gemini API (`gemini-3.5-flash-lite`) |
| PDF | OpenPDF |
| Paper sources | arXiv API, Semantic Scholar API |
| Frontend | React, Vite, Tailwind CSS, Chart.js |
| Tools | IntelliJ IDEA, MySQL Workbench, Postman, Git/GitHub |
 
## Repository structure
 
```
.
|-- backend/
|   `-- src/main/java/com/inteliresearch/backend/
|       |-- controller/   PaperController
|       |-- dto/          Gemini, arXiv and Semantic Scholar DTOs, LimitationCluster, GapScore
|       |-- entity/       Paper, Limitation, ResearchGap
|       |-- repository/   PaperRepository, LimitationRepository, ResearchGapRepository
|       `-- service/      search, extraction, clustering, scoring, explanation, merge, report
|-- frontend/             React dashboard
|-- docs/                 Documentation
`-- README.md
```
 
## Setup and running
 
### Prerequisites
- Java 21
- MySQL 8
- Node.js 18+
- A Google Gemini API key
 
### Backend
1. Create the database:
   ```sql
   CREATE DATABASE inteliresearch_db;
   ```
2. Configure `backend/src/main/resources/application.properties`:
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/inteliresearch_db
   spring.datasource.username=YOUR_DB_USER
   spring.datasource.password=YOUR_DB_PASSWORD
   spring.jpa.hibernate.ddl-auto=update
   gemini.api.key=YOUR_GEMINI_API_KEY
   ```
   **Never commit a real API key.** Keep it in a git-ignored properties file or an environment variable.
3. Start the server:
   ```bash
   cd backend
   ./mvnw spring-boot:run
   ```
   The API is served at `http://localhost:8080`.
 
### Frontend
```bash
cd frontend
npm install
npm run dev
```
The frontend has a mock-data switch so the UI can be built and tested without running the long pipeline. To use the real backend, set the API base URL to `http://localhost:8080` and make sure CORS is enabled for the frontend origin.
 
## API reference
 
Base path: `/api/papers`
 
| Method | Endpoint | Description |
|---|---|---|
| GET | `/search?topic=` | Retrieve and save papers from Semantic Scholar |
| GET | `/search/arxiv?topic=` | Retrieve and save papers from arXiv |
| POST | `/extract-all-limitations` | Extract limitations for all papers not yet processed |
| GET | `/cluster-limitations?topic=` | Cluster limitations and save them as research gaps |
| POST | `/score-gaps?topic=` | Score all gaps for a topic |
| POST | `/explain-gaps?topic=` | Generate explanations for all gaps for a topic |
| POST | `/full-pipeline?topic=` | Run retrieval (arXiv), extraction, clustering, scoring and explanation in one call |
| GET | `/research-gaps?topic=` | Fetch saved gaps for a topic (fast, no LLM calls) |
| GET | `/generate-report?topic=` | Download the PDF report |
 
**Notes**
- Topics with spaces must be URL-encoded (`explainable%20AI%20healthcare`), or set through Postman's Params tab.
- `full-pipeline` takes several minutes, because Gemini calls are spaced 5 seconds apart to respect the free-tier limit. The UI must show a clear loading state.
- Use `/research-gaps` to revisit a topic that has already been processed.
 
**Example gap object**
```json
{
  "id": 23,
  "topic": "explainable AI healthcare",
  "description": "Black box model complexity and interpretability issues",
  "evidenceCount": 4,
  "evidenceScore": 8.4,
  "noveltyScore": 3.0,
  "impactScore": 9.0,
  "feasibilityScore": 7.0,
  "overallScore": 6.9,
  "explanation": "...",
  "supportingPapers": [
    { "id": 3, "title": "...", "authors": "...", "year": 2021,
      "source": "arXiv", "url": "...", "abstractText": "..." }
  ]
}
```
 
## PDF report
 
`GET /api/papers/generate-report?topic=...` returns a PDF with:
1. **Cover page**: project name, topic, generation date
2. **Executive summary**: papers analyzed, gaps identified, top-ranked opportunity, and a validation disclaimer
3. **Detailed research gaps**: ranked by overall score, with recurring gaps (supported by 2 or more distinct papers) listed first and single-paper observations in a separate section. Each gap shows its four sub-scores, overall score, explanation and supporting papers
4. **Methodology and limitations**: how the pipeline works and how much to trust each score
 
## Frontend
 
A React dashboard (Vite, Tailwind CSS, Chart.js) with:
- a topic search box that triggers the pipeline, with a long-running loading state
- ranked gap cards with the overall score and four score bars
- expandable explanations and supporting-paper lists with links to the source papers
- a "Download PDF" action
- a mock-data mode for development
 
## Design decisions
 
| Decision | Reason |
|---|---|
| LLM clustering instead of embeddings and a vector database (FAISS) | Far simpler for a two-person team, and adequate at the scale of tens of papers per topic. The pipeline uses LLM-based grouping rather than a formal vector-similarity step |
| Evidence score and overall score computed in Java | Keeps the objective part of scoring deterministic and the ranking explainable |
| Abstract-only analysis | Many papers are paywalled, so extraction is designed to work on abstracts alone |
| Strict JSON output from the LLM, with code-fence stripping | Makes LLM output parseable by the backend |
| Skip-if-already-processed extraction | Avoids repeated LLM calls on re-runs |
| `findByUrl` duplicate check before saving a paper | Stops repeated searches from saving the same paper multiple times, which would inflate evidence counts |
| `full-pipeline` uses arXiv only | Semantic Scholar's public API is aggressively rate limited |
| Methodology and limitations printed inside the report | Readers see how far to trust the scores |
 
**AI positioning.** The project uses generative AI (an LLM) for structured extraction, clustering, scoring and explanation, and applies the principle behind retrieval-augmented generation by grounding every conclusion in retrieved papers. It has no formal vector-based RAG pipeline. It is not an agentic system and does not implement formal explainable-AI techniques such as SHAP or LIME.
 
## Testing and results
 
The pipeline was run end to end on several topics, including:
 
| Topic | Outcome |
|---|---|
| explainable AI healthcare | Latest run: 29 papers, 8 gaps (6 recurring, 2 single-paper) |
| federated learning healthcare | 3 gaps, each with an explanation |
| large language model hallucination detection | Completed after the Gemini rate-limit fix |
 
Bugs found and fixed during testing:
- **Duplicate papers** inflated evidence counts. Fixed with `findByUrl` checks and a one-time database cleanup.
- **Gemini free-tier limit** (15 requests per minute) caused silent skips. Fixed by spacing calls 5 seconds apart.
- **Off-topic papers** entered through arXiv's default OR matching. Fixed with an AND-joined query, though some still slip through.
- **Long arXiv author lists** failed to insert. Fixed by widening `authors` to TEXT and `title` to 1000 characters.
- **Near-duplicate gaps** from the same paper made single-source gaps look like several independent ones. Addressed with gap merging and by separating recurring gaps from single-paper ones.
 
## Known issues and limitations
 
**Scope and method**
- Analysis uses **abstracts only**, not full text.
- Novelty, Impact and Feasibility are **LLM judgments and are not empirically validated**.
- A "gap" backed by one paper is an observation, not a recurring limitation. The report separates them for that reason.
- The system cannot tell whether a gap was recently solved by a paper it did not retrieve.
- Results depend on source coverage, and niche topics may return few papers.
- Near-identical claims from different papers are counted as separate evidence.
 
**Engineering**
- Free-tier limits apply: Gemini about 15 requests per minute, arXiv at most one request per 3 seconds. Heavy same-day testing can trigger 429 errors, so the full pipeline takes several minutes.
- `ArxivSearchService` has no retry or backoff yet.
- `full-pipeline` has no per-stage error handling, so one failed stage stops the run.
- Retrieval can still return some off-topic papers, and a relevance filter is planned.
- There is no authentication or multi-user isolation. It is a single shared database.
- English-language papers only.
 
## Related tools
 
AI-assisted research gap discovery already exists in commercial and academic tools (for example Elicit, Scite and ResearchRabbit). This project does not claim to invent that category. Its contribution is a transparent, explainable pipeline: objectively computed evidence counts are kept separate from LLM-judged scores, a stated formula combines them, and every gap links to its supporting papers.
 
## Future work
 
- Relevance filtering in retrieval and duplicate detection across sources (title normalization)
- Retry and backoff for arXiv, and per-stage error handling in `full-pipeline`
- Novelty check per gap
- Personalization based on a user's skills, interests and time constraints
- Full-text analysis where papers are openly available
- User accounts, and a feedback loop that learns which gaps users pursue

  ## Output
  
  <img width="1868" height="967" alt="Screenshot 2026-12-08 152524" src="https://github.com/user-attachments/assets/32fd9c36-9700-40a0-9d00-c91e5c18dbbc" />
  <img width="1893" height="908" alt="Screenshot 2026-12-08 150339" src="https://github.com/user-attachments/assets/68295abc-1ebf-4d3d-842a-0ba3e188d5a7" />
  <img width="1665" height="835" alt="Screenshot 2026-12-08 153429" src="https://github.com/user-attachments/assets/d99a2882-5f60-406d-96d7-8f22b0fb52bc" />
  <img width="857" height="802" alt="Screenshot 2026-12-08 152636" src="https://github.com/user-attachments/assets/9d160d66-9a38-456a-8baa-65f1397138f9" />
  
  ## Result
  
  The generated PDF contains a cover page, an executive summary (papers analyzed, gaps identified, top-ranked opportunity), ranked gaps with score breakdowns, explanations and supporting papers, and a methodology and limitations page.




 

 
