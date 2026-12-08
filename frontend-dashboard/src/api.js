import axios from 'axios';
import { mockGaps, mockPapers } from './mockData.js';

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
// In dev, calls go to /api on the Vite server, which proxies them. In a production build, call the backend directly.
const baseURL = import.meta.env.DEV ? '' : import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
const client = axios.create({ baseURL, timeout: 60_000 });
const enc = encodeURIComponent;
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

export async function runPipeline(topic) {
  if (USE_MOCK) { await delay(5000); return mockGaps.map((g) => ({ ...g, topic })); }
  const { data } = await client.post(`/api/papers/full-pipeline?topic=${enc(topic)}`, null, { timeout: 20 * 60 * 1000 });
  return Array.isArray(data) ? data : [];
}

export async function getGaps(topic) {
  if (USE_MOCK) { await delay(500); return mockGaps.map((g) => ({ ...g, topic })); }
  const { data } = await client.get(`/api/papers/research-gaps?topic=${enc(topic)}`);
  return Array.isArray(data) ? data : [];
}

export async function getAllPapers() {
  if (USE_MOCK) { await delay(300); return mockPapers; }
  const { data } = await client.get('/api/papers');
  return Array.isArray(data) ? data : [];
}

export async function downloadReport(topic) {
  if (USE_MOCK) throw new Error('PDF reports need the real backend (mock mode is on).');
  const res = await client.get(`/api/papers/generate-report?topic=${enc(topic)}`, { responseType: 'blob', timeout: 5 * 60 * 1000 });
  const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `research-report-${topic}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Turns any thrown error into { kind: 'pipeline' | 'network', ... } for the UI. */
export function normalizeError(err) {
  const d = err?.response?.data;
  if (d && typeof d === 'object' && !(d instanceof Blob) && (d.failedStage || d.error || d.hint)) {
    return { kind: 'pipeline', failedStage: d.failedStage || 'unknown stage', error: d.error || 'Unknown error', hint: d.hint || '' };
  }
  if (err?.response) return { kind: 'pipeline', failedStage: 'server', error: `The server responded with status ${err.response.status}.`, hint: '' };
  const timeout = err?.code === 'ECONNABORTED' || /timeout/i.test(err?.message || '');
  return {
    kind: 'network',
    message: timeout
      ? 'The analysis took longer than expected and the connection timed out. The backend may still have finished and saved the results.'
      : "We couldn't reach the server. Check that the backend is running, or load results saved earlier.",
  };
}

export const papersForTopic = (papers, topic) =>
  papers.filter((p) => p?.topic && p.topic.trim().toLowerCase() === topic.trim().toLowerCase()).length;

export const distinctTopics = (papers) => {
  const seen = new Map();
  for (const p of papers) {
    const t = p?.topic?.trim();
    if (t && !seen.has(t.toLowerCase())) seen.set(t.toLowerCase(), t);
  }
  return [...seen.values()];
};
