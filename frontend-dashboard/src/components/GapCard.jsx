import { useState } from 'react';
import { KindBadge, OverallBadge, ScoreBars, card } from './ui.jsx';
import { gapName, isRecurring, papersOf } from '../utils.js';

export default function GapCard({ gap, rank, selected, onSelect, onDetails, starred, onStar }) {
  const [more, setMore] = useState(false);
  const stop = (fn) => (e) => { e.stopPropagation(); fn(); };
  const exp = gap.explanation;
  return (
    <article
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onSelect(); } }}
      aria-label={`${rank ? `Rank ${rank}: ` : ''}${gapName(gap)}`}
      aria-current={selected ? 'true' : undefined}
      className={`${card} p-4 sm:p-5 cursor-pointer transition-shadow hover:shadow-md ${selected ? 'ring-2 ring-indigo-500' : ''}`}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 items-start">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
            {rank && <span className="font-mono font-semibold text-stone-700 dark:text-stone-300">#{rank}</span>}
            <KindBadge recurring={isRecurring(gap)} />
            <span>{gap.evidenceCount ?? 0} mentions · {papersOf(gap).length} paper{papersOf(gap).length === 1 ? '' : 's'}</span>
          </div>
          <h3 className="mt-2 font-serif text-lg leading-snug">{gap.suggestedTitle || <span className="italic text-stone-500">Suggested title not available</span>}</h3>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">Gap: {gapName(gap)}</p>
        </div>
        <div className="flex flex-col items-end gap-2 shrink-0">
          <OverallBadge value={gap.overallScore} />
          <button onClick={stop(onStar)} aria-pressed={starred} aria-label={starred ? 'Remove from shortlist' : 'Add to shortlist'}
            className={`text-xl leading-none rounded p-1 ${starred ? 'text-amber-500' : 'text-stone-400 hover:text-amber-500'}`}>{starred ? '★' : '☆'}</button>
        </div>
      </div>
      <div className="mt-4"><ScoreBars gap={gap} /></div>
      <div className="mt-4 text-sm text-stone-700 dark:text-stone-300">
        {exp ? (
          <>
            <p className={more ? '' : 'line-clamp-2'}>{exp}</p>
            <button onClick={stop(() => setMore(!more))} className="text-indigo-600 dark:text-indigo-400 text-sm mt-1 hover:underline" aria-expanded={more}>{more ? 'Show less' : 'Read more'}</button>
          </>
        ) : <p className="italic text-stone-500">Explanation not available</p>}
      </div>
      <div className="mt-3 flex justify-end">
        <button onClick={stop(onDetails)} className="text-sm font-medium rounded-md border border-stone-300 dark:border-stone-700 px-3 py-1.5 hover:bg-stone-100 dark:hover:bg-stone-800">View details</button>
      </div>
    </article>
  );
}
