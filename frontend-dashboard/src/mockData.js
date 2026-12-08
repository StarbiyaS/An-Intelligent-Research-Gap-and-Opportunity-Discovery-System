const paper = (id, title, authors, year, topic = 'explainable AI healthcare') => ({
  id, title, authors, year, source: 'arXiv', topic,
  url: `http://arxiv.org/abs/21${String(id).padStart(2, '0')}.0000${id}v1`,
  abstractText: `${title}. This study examines current approaches and reports that existing methods leave important questions open. We find limited evaluation with real clinicians, small datasets and little evidence on long-term use. Further work is needed before such systems can be deployed responsibly.`,
});

const p = [
  paper(1, 'Explainable AI, but explainable to whom?', 'J. Gerlings, M. Jensen, A. Shollo', 2021),
  paper(2, 'Clinician trust in black-box diagnostic models', 'S. Rao, L. Chen', 2022),
  paper(3, 'Saliency maps fail sanity checks in radiology', 'K. Patel, R. Okafor', 2023),
  paper(4, 'Evaluating explanations with physicians: a user study', 'M. Silva, T. Novak', 2022),
  paper(5, 'Fairness of explanations across patient groups', 'H. Kim, D. Mensah', 2023),
  paper(6, 'Federated learning for hospital networks', 'A. Ivanova', 2022, 'federated learning healthcare'),
  paper(7, 'Explaining sepsis predictions in the ICU', 'P. Laurent', 2024),
  paper(8, 'Counterfactual explanations for EHR models', 'Y. Tanaka, B. Moreau', 2021),
];

export const mockPapers = p;

export const mockGaps = [
  { id: 101, topic: 'explainable AI healthcare', description: 'Impact of opacity on clinician trust, confidence, and adoption', evidenceCount: 8,
    supportingPapers: [p[0], p[1], p[3]], evidenceScore: 10, noveltyScore: 5, impactScore: 9, feasibilityScore: 7, overallScore: 7.9,
    explanation: 'Several papers report that clinicians hesitate to rely on models whose reasoning they cannot inspect. Few studies measure how explanations change trust over time. A controlled study with practising physicians would give direct evidence. This is feasible with a small user study and public imaging data.',
    suggestedTitle: 'Evaluating Textual and Visual Explainable AI Methods with Physicians for Medical Image Diagnosis' },
  { id: 102, topic: 'explainable AI healthcare', description: 'Lack of standard metrics to evaluate explanation quality', evidenceCount: 5,
    supportingPapers: [p[2], p[3]], evidenceScore: 8, noveltyScore: 7, impactScore: 8, feasibilityScore: 8, overallScore: 7.8,
    explanation: 'Papers use incompatible ways to judge whether an explanation is good. Saliency methods in particular can look convincing while being unfaithful. A benchmark comparing faithfulness metrics on public datasets would be a concrete contribution.',
    suggestedTitle: 'A Benchmark of Faithfulness Metrics for Saliency Explanations in Chest X-ray Models' },
  { id: 103, topic: 'explainable AI healthcare', description: 'Explanations may hide bias across patient subgroups', evidenceCount: 3,
    supportingPapers: [p[4], p[1]], evidenceScore: 6, noveltyScore: 8, impactScore: 7, feasibilityScore: 5, overallScore: 6.4,
    explanation: 'Explanation quality is rarely compared across demographic groups. This could mask unfair behaviour. Auditing explanations by subgroup on an open EHR dataset is a promising but data-dependent project.',
    suggestedTitle: 'Auditing Explanation Fairness Across Patient Subgroups in Clinical Risk Models' },
  { id: 104, topic: 'explainable AI healthcare', description: 'Real-time explanations for ICU alerting are unexplored', evidenceCount: 1,
    supportingPapers: [p[6]], evidenceScore: 3, noveltyScore: 9, impactScore: 8, feasibilityScore: 4, overallScore: 5.6,
    explanation: 'One paper notes that explanations are computed offline and are too slow for bedside alerts. Fast approximations have not been tested in this setting.',
    suggestedTitle: 'Low-Latency Explanations for Sepsis Early-Warning Alerts' },
  { id: 105, topic: 'explainable AI healthcare', description: 'Counterfactuals for EHR models produce unrealistic patients', evidenceCount: 1,
    supportingPapers: [p[7]], evidenceScore: 2, noveltyScore: 6, impactScore: null, feasibilityScore: 6, overallScore: 4.2,
    explanation: null, suggestedTitle: null },
];
