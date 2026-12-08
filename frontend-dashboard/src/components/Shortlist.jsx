import { useState } from 'react';
import { OverallBadge, btnGhost, card } from './ui.jsx';
import { SCORE_TYPES, copyText, fmt, gapName, papersOf } from '../utils.js';

export default function Shortlist({ topic, gaps, onRemove, onDetails }) {
  const [copied, setCopied] = useState(false);
  if (!gaps.length) return <div className={`${card} p-10 text-center text-stone-600 dark:text-stone-400`}>No gaps shortlisted yet. Tap the ☆ on a gap to save it here.</div>;
  const text = [`Shortlist for "${topic}"`, '', ...gaps.map((g, i) => [
    `${i + 1}. ${g.suggestedTitle || 'Title not available'}`,
    `   Gap: ${gapName(g)}`,
    `   Overall ${fmt(g.overallScore)} | ${SCORE_TYPES.map((t) => `${t.label} ${fmt(g[t.key])}`).join(' | ')}`,
    `   Supporting papers: ${papersOf(g).length}`,
    ...papersOf(g).map((p) => `   - ${p.title || 'Untitled'}${p.url ? ` (${p.url})` : ''}`),
  ].join('\n'))].join('\n');
  return (
    <div>
      <div className="flex justify-end mb-3">
        <button className={btnGhost} onClick={async () => { if (await copyText(text)) { setCopied(true); setTimeout(() => setCopied(false), 1500); } }}>{copied ? 'Copied ✓' : 'Copy as text'}</button>
      </div>
      <div className="flex gap-4 overflow-x-auto pb-3 snap-x">
        {gaps.map((g) => (
          <div key={g.id} className={`${card} p-4 w-72 shrink-0 snap-start flex flex-col`}>
            <div className="flex justify-between items-start gap-2">
              <OverallBadge value={g.overallScore} />
              <button onClick={() => onRemove(g.id)} aria-label="Remove from shortlist" className="text-amber-500 text-xl leading-none">★</button>
            </div>
            <h3 className="mt-2 font-serif leading-snug">{g.suggestedTitle || 'Title not available'}</h3>
            <p className="text-xs mt-1 text-stone-600 dark:text-stone-400">{gapName(g)}</p>
            <table className="mt-3 text-sm w-full">
              <tbody>
                {SCORE_TYPES.map((t) => <tr key={t.key}><th scope="row" className="text-left font-normal py-0.5" style={{ color: t.color }}>{t.label}</th><td className="text-right tabular-nums">{fmt(g[t.key])}</td></tr>)}
                <tr><th scope="row" className="text-left font-normal py-0.5">Papers</th><td className="text-right">{papersOf(g).length}</td></tr>
              </tbody>
            </table>
            <button onClick={() => onDetails(g.id)} className="mt-auto pt-3 text-sm text-indigo-600 dark:text-indigo-400 hover:underline text-left">View details</button>
          </div>
        ))}
      </div>
    </div>
  );
}
