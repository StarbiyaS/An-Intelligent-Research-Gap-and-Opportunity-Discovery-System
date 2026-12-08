import { useEffect, useRef, useState } from 'react';
import { KindBadge, OverallBadge, btnGhost, btnPrimary } from './ui.jsx';
import { SCORE_TYPES, copyText, fmt, gapName, isRecurring, papersOf } from '../utils.js';

function Paper({ p }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="rounded-lg border border-stone-200 dark:border-stone-800 p-3">
      {p.url ? <a href={p.url} target="_blank" rel="noopener noreferrer" className="font-medium text-indigo-700 dark:text-indigo-300 hover:underline">{p.title || 'Untitled paper'} <span aria-hidden="true">↗</span><span className="sr-only">(opens in a new tab)</span></a>
        : <span className="font-medium">{p.title || 'Untitled paper'}</span>}
      <p className="text-xs mt-1 text-stone-600 dark:text-stone-400">{p.authors || 'Authors not available'} · {p.year ?? 'Year n/a'} <span className="ml-1 rounded bg-orange-100 text-orange-900 dark:bg-orange-900/40 dark:text-orange-200 px-1.5 py-0.5">{p.source || 'Unknown source'}</span></p>
      {p.abstractText && (
        <>
          <button onClick={() => setOpen(!open)} aria-expanded={open} className="text-xs mt-2 text-indigo-600 dark:text-indigo-400 hover:underline">{open ? 'Hide abstract' : 'Show abstract'}</button>
          {open && <p className="mt-2 text-sm text-stone-700 dark:text-stone-300 whitespace-pre-line">{p.abstractText}</p>}
        </>
      )}
    </li>
  );
}

export default function GapDrawer({ gap, onClose, starred, onStar }) {
  const closeRef = useRef(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const prev = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus?.(); };
  }, [onClose]);
  const papers = papersOf(gap);
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
      <aside role="dialog" aria-modal="true" aria-labelledby="drawer-title" className="relative w-full max-w-xl h-full overflow-y-auto bg-white dark:bg-stone-900 shadow-2xl p-5 sm:p-6">
        <div className="flex justify-between items-start gap-3">
          <div className="min-w-0">
            <KindBadge recurring={isRecurring(gap)} />
            <h2 id="drawer-title" className="mt-2 text-lg font-semibold">{gapName(gap)}</h2>
          </div>
          <button ref={closeRef} onClick={onClose} aria-label="Close details" className="shrink-0 rounded-md px-2 py-1 text-xl hover:bg-stone-100 dark:hover:bg-stone-800">✕</button>
        </div>
        <div className="mt-5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 p-4">
          <p className="text-xs uppercase tracking-wide text-indigo-700 dark:text-indigo-300">Suggested project title</p>
          <p className="mt-1 font-serif text-xl">{gap.suggestedTitle || 'Not available'}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className={btnGhost} disabled={!gap.suggestedTitle} onClick={async () => { if (await copyText(gap.suggestedTitle)) { setCopied(true); setTimeout(() => setCopied(false), 1500); } }}>{copied ? 'Copied ✓' : 'Copy title'}</button>
            <button className={starred ? btnGhost : btnPrimary} aria-pressed={starred} onClick={onStar}>{starred ? '★ In shortlist' : '☆ Add to shortlist'}</button>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-5 gap-2">
          <div className="rounded-lg border border-stone-200 dark:border-stone-800 p-2 text-center"><p className="text-xs text-stone-500">Overall</p><div className="mt-1"><OverallBadge value={gap.overallScore} /></div></div>
          {SCORE_TYPES.map((t) => (
            <div key={t.key} className="rounded-lg border border-stone-200 dark:border-stone-800 p-2 text-center">
              <p className="text-xs" style={{ color: t.color }}>{t.label}</p>
              <p className="mt-1 font-semibold tabular-nums text-sm">{fmt(gap[t.key])}</p>
            </div>
          ))}
        </div>
        <h3 className="mt-6 font-semibold">Why this is a gap</h3>
        <p className="mt-1 text-sm text-stone-700 dark:text-stone-300">{gap.explanation || 'Not available'}</p>
        <h3 className="mt-6 font-semibold">Supporting papers ({papers.length})</h3>
        <p className="text-sm text-amber-800 dark:text-amber-300 mt-1">Read these papers first, and check for newer work, before choosing this project.</p>
        {papers.length ? <ul className="mt-3 space-y-2">{papers.map((p, i) => <Paper key={p.id ?? i} p={p} />)}</ul> : <p className="mt-2 text-sm text-stone-500">No supporting papers recorded.</p>}
      </aside>
    </div>
  );
}
