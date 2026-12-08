import { useEffect, useState } from 'react';

const STEPS = [
  'Retrieving recent papers from arXiv for your topic…',
  'Reading abstracts and extracting stated limitations…',
  'Grouping similar limitations into themes…',
  'Scoring each gap for evidence, novelty, impact and feasibility…',
  'Writing explanations and suggested project titles…',
];

export default function Running({ topic }) {
  const [start] = useState(() => Date.now());
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const secs = Math.floor((now - start) / 1000);
  const step = Math.floor(secs / 8) % STEPS.length;
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  return (
    <section className="min-h-[75vh] flex items-center justify-center px-4" aria-busy="true">
      <div className="max-w-xl w-full text-center">
        <p className="text-sm uppercase tracking-widest text-indigo-600 dark:text-indigo-400">Analysing</p>
        <h1 className="font-serif text-3xl sm:text-4xl mt-2 break-words">{topic}</h1>
        <p className="mt-6 font-mono text-5xl tabular-nums" aria-label={`Elapsed time ${mm} minutes ${ss} seconds`}>{mm}:{ss}</p>
        <div className="mt-6 h-2 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden" role="progressbar" aria-label="Analysis in progress">
          <div className="indeterminate h-full w-1/3 rounded-full bg-indigo-600" />
        </div>
        <ul className="mt-8 space-y-2 text-left" aria-live="polite">
          {STEPS.map((s, i) => (
            <li key={s} className={`flex gap-3 text-sm transition-opacity ${i === step ? 'opacity-100 font-medium' : 'opacity-40'}`}>
              <span aria-hidden="true">{i === step ? '●' : '○'}</span>{s}
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm text-stone-600 dark:text-stone-400">This usually takes 3 to 10 minutes. Keep this tab open. The steps above describe the process; they don't track live progress.</p>
      </div>
    </section>
  );
}
