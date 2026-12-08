import { SCORE_TYPES, bandClass, fmt, num } from '../utils.js';

export function OverallBadge({ value, size = 'md' }) {
  const s = size === 'lg' ? 'text-xl px-3 py-1.5' : 'text-sm px-2 py-0.5';
  return (
    <span className={`inline-flex items-center rounded-md font-semibold tabular-nums ${s} ${bandClass(value)}`}
      title="Overall score (1 to 10)" aria-label={`Overall score ${fmt(value)}`}>
      {num(value) == null ? 'N/A' : num(value).toFixed(1)}
    </span>
  );
}

export function KindBadge({ recurring }) {
  return recurring
    ? <span className="rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-200 text-xs px-2 py-0.5 font-medium">Recurring</span>
    : <span className="rounded-full bg-stone-200 text-stone-700 dark:bg-stone-700 dark:text-stone-200 text-xs px-2 py-0.5 font-medium">Single paper</span>;
}

export function ScoreBars({ gap }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5">
      {SCORE_TYPES.map((t) => {
        const v = num(gap[t.key]);
        return (
          <div key={t.key}>
            <div className="flex justify-between text-xs"><dt className="text-stone-600 dark:text-stone-400">{t.label}</dt><dd className="tabular-nums">{v == null ? 'N/A' : v.toFixed(1)}</dd></div>
            <div className="h-1.5 rounded bg-stone-200 dark:bg-stone-700 overflow-hidden" role="meter" aria-label={`${t.label} score`} aria-valuemin={0} aria-valuemax={10} aria-valuenow={v ?? undefined} aria-valuetext={fmt(v)}>
              <div className={`h-full ${t.bar}`} style={{ width: `${v == null ? 0 : v * 10}%` }} />
            </div>
          </div>
        );
      })}
    </dl>
  );
}

export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-md bg-stone-200 dark:bg-stone-800 ${className}`} />;
}

export const btn = 'inline-flex items-center justify-center gap-1.5 rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:opacity-60';
export const btnPrimary = `${btn} bg-indigo-600 text-white hover:bg-indigo-700`;
export const btnGhost = `${btn} border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800`;
export const card = 'rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900';
