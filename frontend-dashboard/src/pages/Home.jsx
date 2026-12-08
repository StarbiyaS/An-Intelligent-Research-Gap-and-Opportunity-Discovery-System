import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { distinctTopics, getAllPapers } from '../api.js';
import { Skeleton, btnPrimary } from '../components/ui.jsx';

const EXAMPLES = ['explainable AI healthcare', 'federated learning healthcare', 'graph neural networks drug discovery', 'LLM code generation security'];

export default function Home() {
  const nav = useNavigate();
  const [topic, setTopic] = useState('');
  const [err, setErr] = useState('');
  const [prev, setPrev] = useState(null);
  const [prevErr, setPrevErr] = useState(false);

  useEffect(() => { getAllPapers().then((p) => setPrev(distinctTopics(p))).catch(() => { setPrev([]); setPrevErr(true); }); }, []);

  const clean = topic.trim().replace(/\s+/g, ' ');
  const words = clean ? clean.split(' ').length : 0;
  const submit = (e) => {
    e.preventDefault();
    if (!clean) { setErr('Enter a research topic.'); return; }
    nav(`/results?topic=${encodeURIComponent(clean)}&run=1`);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-14 sm:py-24">
      <p className="text-sm uppercase tracking-widest text-indigo-600 dark:text-indigo-400">For final-year project hunting</p>
      <h1 className="mt-3 font-serif text-4xl sm:text-6xl leading-tight">Find the open problems real papers keep pointing at.</h1>
      <p className="mt-4 text-lg text-stone-600 dark:text-stone-400">InteliResearch AI reads recent arXiv abstracts, collects the limitations authors admit to, and ranks them as research gaps you could build a project on.</p>

      <form onSubmit={submit} noValidate className="mt-10">
        <label htmlFor="topic" className="block text-sm font-medium">Research topic</label>
        <div className="mt-2 flex flex-col sm:flex-row gap-2">
          <input id="topic" value={topic} onChange={(e) => { setTopic(e.target.value); setErr(''); }} placeholder="e.g. explainable AI healthcare"
            aria-invalid={!!err} aria-describedby="topic-hint topic-err"
            className="flex-1 min-w-0 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 px-4 py-3 text-lg" />
          <button type="submit" className={`${btnPrimary} py-3 text-base`}>Find research gaps</button>
        </div>
        <p id="topic-err" role="alert" className="mt-2 text-sm text-rose-700 dark:text-rose-300">{err}</p>
        <p id="topic-hint" className={`text-sm ${words > 5 ? 'text-amber-700 dark:text-amber-300' : 'text-stone-500'}`}>
          {words > 5 ? `That's ${words} words. Very long topics return few papers; try 2 to 5 words.` : 'Use 2 to 5 words. Very long topics return few papers.'}
        </p>
        <p className="mt-3 text-sm rounded-md bg-stone-100 dark:bg-stone-900 p-3">⏱ Analysis takes several minutes. Keep this tab open.</p>
      </form>

      <div className="mt-8">
        <p className="text-sm font-medium">Try an example</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {EXAMPLES.map((t) => <button key={t} type="button" onClick={() => { setTopic(t); setErr(''); document.getElementById('topic')?.focus(); }} className="rounded-full border border-stone-300 dark:border-stone-700 px-3 py-1 text-sm hover:bg-stone-100 dark:hover:bg-stone-800">{t}</button>)}
        </div>
      </div>

      <section className="mt-10" aria-labelledby="prev-h">
        <h2 id="prev-h" className="text-sm font-medium">Previous topics <span className="font-normal text-stone-500">open saved results instantly</span></h2>
        <div className="mt-2 flex flex-wrap gap-2">
          {prev === null ? [0, 1, 2].map((i) => <Skeleton key={i} className="h-8 w-40 rounded-full" />)
            : prev.length ? prev.map((t) => <button key={t} onClick={() => nav(`/results?topic=${encodeURIComponent(t)}`)} className="rounded-full bg-indigo-50 text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200 px-3 py-1 text-sm hover:bg-indigo-100 dark:hover:bg-indigo-900">{t}</button>)
            : <p className="text-sm text-stone-500">{prevErr ? "Couldn't load previous topics. Is the backend running?" : 'No topics analysed yet.'}</p>}
        </div>
      </section>
    </div>
  );
}
