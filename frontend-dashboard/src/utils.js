export const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
export const fmt = (v) => (num(v) == null ? 'Not available' : num(v).toFixed(1));
export const papersOf = (g) => (Array.isArray(g?.supportingPapers) ? g.supportingPapers : []);
export const isRecurring = (g) => papersOf(g).length >= 2;
export const truncate = (s, n) => (!s ? '' : s.length > n ? s.slice(0, n - 1) + '…' : s);
export const gapName = (g) => g?.description || 'Unnamed gap';

/** One color per score type, used by bars, legends and charts. */
export const SCORE_TYPES = [
  { key: 'evidenceScore', label: 'Evidence', color: '#2563eb', bar: 'bg-blue-600' },
  { key: 'noveltyScore', label: 'Novelty', color: '#9333ea', bar: 'bg-purple-600' },
  { key: 'impactScore', label: 'Impact', color: '#e11d48', bar: 'bg-rose-600' },
  { key: 'feasibilityScore', label: 'Feasibility', color: '#0d9488', bar: 'bg-teal-600' },
];

export const SORT_OPTIONS = [
  { key: 'overallScore', label: 'Overall' },
  { key: 'impactScore', label: 'Impact' },
  { key: 'feasibilityScore', label: 'Feasibility' },
  { key: 'noveltyScore', label: 'Novelty' },
  { key: 'evidenceScore', label: 'Evidence' },
];

export function bandClass(v) {
  const n = num(v);
  if (n == null) return 'bg-stone-200 text-stone-700 dark:bg-stone-700 dark:text-stone-200';
  if (n >= 7) return 'bg-green-700 text-white';
  if (n >= 5) return 'bg-amber-400 text-amber-950';
  return 'bg-stone-500 text-white';
}

export const sortGaps = (gaps, key = 'overallScore') =>
  [...gaps].sort((a, b) => (num(b[key]) ?? -1) - (num(a[key]) ?? -1));

/** Groups single-paper gaps by their one source paper. */
export function groupSingles(gaps) {
  const groups = new Map();
  for (const g of gaps) {
    const p = papersOf(g)[0] || {};
    const k = p.id ?? p.title ?? 'unknown';
    if (!groups.has(k)) groups.set(k, { paper: p, gaps: [] });
    groups.get(k).gaps.push(g);
  }
  return [...groups.values()];
}

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    const t = document.createElement('textarea');
    t.value = text; document.body.appendChild(t); t.select();
    const ok = document.execCommand('copy'); t.remove(); return ok;
  }
}
