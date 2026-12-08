import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { downloadReport, getAllPapers, getGaps, normalizeError, papersForTopic, runPipeline } from '../api.js';
import { GapRadar, ImpactFeasibility, OverallBar } from '../components/Charts.jsx';
import GapCard from '../components/GapCard.jsx';
import GapDrawer from '../components/GapDrawer.jsx';
import Running from '../components/Running.jsx';
import ErrorCard from '../components/ErrorCard.jsx';
import Shortlist from '../components/Shortlist.jsx';
import { OverallBadge, Skeleton, btnGhost, btnPrimary, card } from '../components/ui.jsx';
import { useShortlist } from '../hooks/useShortlist.js';
import { SCORE_TYPES, SORT_OPTIONS, fmt, gapName, groupSingles, isRecurring, num, sortGaps, truncate } from '../utils.js';

const DISCLAIMER = 'Gaps, scores and project titles are AI-assisted suggestions from paper abstracts. Check the supporting papers and look for existing work before choosing a project. A gap backed by one paper is not evidence of a recurring problem.';

export default function Results() {
  const [params, setParams] = useSearchParams();
  const topic = (params.get('topic') || '').trim();
  const shouldRun = params.get('run') === '1';
  const [status, setStatus] = useState('loading');
  const [gaps, setGaps] = useState([]);
  const [paperCount, setPaperCount] = useState(null);
  const [error, setError] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [drawerId, setDrawerId] = useState(null);
  const [tab, setTab] = useState('gaps');
  const [sortKey, setSortKey] = useState('overallScore');
  const [filter, setFilter] = useState('all');
  const [minScore, setMinScore] = useState(0);
  const [query, setQuery] = useState('');
  const [dl, setDl] = useState({ busy: false, msg: '' });
  const shortlist = useShortlist(topic);
  const reqId = useRef(0);

  const loadCount = useCallback(() => {
    getAllPapers().then((p) => setPaperCount(papersForTopic(p, topic))).catch(() => setPaperCount(null));
  }, [topic]);

  const finish = (data) => {
    setGaps(data);
    const top = sortGaps(data.filter(isRecurring))[0] || sortGaps(data)[0];
    setSelectedId(top?.id ?? null);
    setStatus('ready');
    loadCount();
  };

  const loadSaved = useCallback(async () => {
    const id = ++reqId.current;
    setStatus('loading'); setError(null);
    try { const d = await getGaps(topic); if (id === reqId.current) finish(d); }
    catch (e) { if (id === reqId.current) { setError(normalizeError(e)); setStatus('error'); } }
  }, [topic]); // eslint-disable-line

  const run = useCallback(async () => {
    const id = ++reqId.current;
    setStatus('running'); setError(null);
    try {
      const d = await runPipeline(topic);
      if (id !== reqId.current) return;
      setParams({ topic }, { replace: true });
      finish(d);
    } catch (e) { if (id === reqId.current) { setError(normalizeError(e)); setStatus('error'); } }
  }, [topic]); // eslint-disable-line

  useEffect(() => {
    if (!topic) return;
    if (shouldRun) run(); else loadSaved();
  }, [topic]); // eslint-disable-line

  useEffect(() => {
    if (status !== 'running') return;
    const h = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [status]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return gaps.filter((g) => {
      if (filter === 'recurring' && !isRecurring(g)) return false;
      if (filter === 'single' && isRecurring(g)) return false;
      if (minScore > 0 && (num(g.overallScore) ?? 0) < minScore) return false;
      if (q && !`${g.description || ''} ${g.suggestedTitle || ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [gaps, filter, minScore, query]);

  const recurring = useMemo(() => sortGaps(visible.filter(isRecurring), sortKey), [visible, sortKey]);
  const singles = useMemo(() => groupSingles(sortGaps(visible.filter((g) => !isRecurring(g)), sortKey)), [visible, sortKey]);
  const allRecurring = useMemo(() => sortGaps(gaps.filter(isRecurring)), [gaps]);
  const chartGaps = useMemo(() => [...sortGaps(visible.filter(isRecurring)), ...sortGaps(visible.filter((g) => !isRecurring(g)))], [visible]);
  const selected = gaps.find((g) => g.id === selectedId) || chartGaps[0];
  const drawerGap = gaps.find((g) => g.id === drawerId);
  const starredGaps = gaps.filter((g) => shortlist.has(g.id));

  if (!topic) return <div className="p-10 text-center">No topic given. <Link to="/" className="underline">Search for a topic</Link></div>;
  if (status === 'running') return <Running topic={topic} />;
  if (status === 'error') return <ErrorCard error={error} onRetry={run} onLoadSaved={loadSaved} />;

  const onRunAgain = () => {
    if (confirm(`Run the full analysis again for "${topic}"? This takes several minutes and replaces nothing until it finishes.`)) run();
  };
  const onDownload = async () => {
    setDl({ busy: true, msg: '' });
    try { await downloadReport(topic); setDl({ busy: false, msg: '' }); }
    catch (e) { setDl({ busy: false, msg: e?.response ? 'The report could not be generated. Try again in a moment.' : e.message || 'Download failed.' }); }
  };

  const top = allRecurring[0];
  const cardProps = (g, rank) => ({
    gap: g, rank, selected: selected?.id === g.id, onSelect: () => setSelectedId(g.id),
    onDetails: () => { setSelectedId(g.id); setDrawerId(g.id); }, starred: shortlist.has(g.id), onStar: () => shortlist.toggle(g.id),
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
      <div className="grid gap-4 sm:flex sm:items-end sm:justify-between">
        <div className="min-w-0">
          <Link to="/" className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline">← New search</Link>
          <p className="mt-2 text-xs uppercase tracking-widest text-stone-500">Research gaps for</p>
          <h1 className="font-serif text-3xl sm:text-4xl break-words">{topic}</h1>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button className={btnPrimary} onClick={onDownload} disabled={dl.busy || status !== 'ready'}>{dl.busy ? 'Preparing PDF…' : '⇩ Download PDF report'}</button>
          <button className={btnGhost} onClick={onRunAgain}>↻ Run again</button>
        </div>
      </div>
      {dl.msg && <p role="alert" className="mt-3 text-sm text-rose-700 dark:text-rose-300">{dl.msg}</p>}
      <p className="mt-4 text-sm rounded-lg border border-amber-300 bg-amber-50 text-amber-950 dark:bg-amber-950/30 dark:text-amber-100 dark:border-amber-800 p-3">{DISCLAIMER}</p>

      {status === 'loading' ? <LoadingSkeleton /> : gaps.length === 0 ? (
        <div className={`${card} mt-8 p-10 text-center`}>
          <p className="text-lg font-medium">Not enough on-topic papers were found. Try a broader topic.</p>
          <div className="mt-4 flex justify-center gap-2"><Link to="/" className={btnPrimary}>New search</Link><button className={btnGhost} onClick={onRunAgain}>Run analysis</button></div>
        </div>
      ) : (
        <>
          <section aria-label="Summary" className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Stat label="Papers analyzed" value={paperCount ?? '—'} />
            <Stat label="Recurring gaps" value={allRecurring.length} />
            <Stat label="Single-paper observations" value={gaps.length - allRecurring.length} />
            <div className={`${card} p-4 col-span-2 lg:col-span-1`}>
              <p className="text-xs text-stone-500">Top recurring gap</p>
              {top ? <div className="mt-1 flex items-start gap-2"><OverallBadge value={top.overallScore} /><p className="text-sm font-medium leading-snug">{truncate(top.suggestedTitle || gapName(top), 90)}</p></div> : <p className="mt-1 text-sm">No recurring gaps yet</p>}
            </div>
          </section>

          <section aria-label="Charts" className="mt-6 grid lg:grid-cols-3 gap-4">
            <div className={`${card} p-4 lg:col-span-2`}>
              <h2 className="font-semibold">Overall score per gap</h2>
              <p className="text-xs text-stone-500 mb-2">Recurring gaps first (indigo), then single-paper observations (grey). Click a bar to select it.</p>
              <OverallBar gaps={chartGaps} selectedId={selected?.id} onSelect={setSelectedId} />
              <p className="sr-only">{chartGaps.map((g) => `${gapName(g)}: ${fmt(g.overallScore)}`).join('. ')}</p>
            </div>
            <div className={`${card} p-4`}>
              <h2 className="font-semibold">Selected gap profile</h2>
              {selected ? <>
                <p className="text-xs text-stone-500 mb-2 line-clamp-2">{gapName(selected)}</p>
                <GapRadar gap={selected} />
                <p className="text-xs text-stone-600 dark:text-stone-400 mt-2">{SCORE_TYPES.map((t) => `${t.label} ${fmt(selected[t.key])}`).join(' · ')}</p>
              </> : <p className="text-sm text-stone-500 mt-2">Select a gap to see its scores.</p>}
            </div>
            <div className={`${card} p-4 lg:col-span-3`}>
              <h2 className="font-semibold">Impact vs feasibility</h2>
              <p className="text-xs text-stone-500 mb-2">Bubble size shows how many times the limitation was mentioned. The green shaded corner (impact and feasibility both 7 or more) is the sweet spot: worthwhile problems you can realistically tackle in a final-year project.</p>
              <ImpactFeasibility gaps={chartGaps} onSelect={setSelectedId} />
              <p className="sr-only">{chartGaps.map((g) => `${gapName(g)}: feasibility ${fmt(g.feasibilityScore)}, impact ${fmt(g.impactScore)}, ${g.evidenceCount ?? 0} mentions`).join('. ')}</p>
            </div>
          </section>

          <div role="tablist" aria-label="View" className="mt-8 flex gap-1 border-b border-stone-200 dark:border-stone-800">
            {[['gaps', `All gaps (${gaps.length})`], ['shortlist', `★ Shortlist (${starredGaps.length})`]].map(([k, l]) => (
              <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
                className={`px-4 py-2 text-sm font-medium -mb-px border-b-2 ${tab === k ? 'border-indigo-600 text-indigo-700 dark:text-indigo-300' : 'border-transparent text-stone-600 dark:text-stone-400'}`}>{l}</button>
            ))}
          </div>

          {tab === 'shortlist' ? (
            <div className="mt-5" role="tabpanel"><Shortlist topic={topic} gaps={starredGaps} onRemove={shortlist.toggle} onDetails={setDrawerId} /></div>
          ) : (
            <div role="tabpanel">
              <div className={`${card} mt-5 p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-4`}>
                <label className="text-sm">Search<input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Gap or title…" className="mt-1 w-full rounded-md border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2" /></label>
                <label className="text-sm">Sort by<select value={sortKey} onChange={(e) => setSortKey(e.target.value)} className="mt-1 w-full rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 px-3 py-2">{SORT_OPTIONS.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}</select></label>
                <label className="text-sm">Show<select value={filter} onChange={(e) => setFilter(e.target.value)} className="mt-1 w-full rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 px-3 py-2"><option value="all">All gaps</option><option value="recurring">Recurring only</option><option value="single">Single-paper only</option></select></label>
                <label className="text-sm">Minimum overall score: <span className="font-semibold tabular-nums">{minScore.toFixed(1)}</span><input type="range" min="0" max="10" step="0.5" value={minScore} onChange={(e) => setMinScore(Number(e.target.value))} className="mt-3 w-full accent-indigo-600" /></label>
              </div>
              {!visible.length && <p className="mt-8 text-center text-stone-600 dark:text-stone-400">No gaps match these filters.</p>}
              {recurring.length > 0 && (
                <section className="mt-6" aria-labelledby="rec-h">
                  <h2 id="rec-h" className="text-xl font-semibold">Recurring gaps <span className="text-sm font-normal text-stone-500">mentioned by 2 or more papers</span></h2>
                  <div className="mt-3 grid md:grid-cols-2 gap-4">{recurring.map((g, i) => <GapCard key={g.id} {...cardProps(g, i + 1)} />)}</div>
                </section>
              )}
              {singles.length > 0 && (
                <section className="mt-10" aria-labelledby="sin-h">
                  <h2 id="sin-h" className="text-xl font-semibold">Single-paper observations <span className="text-sm font-normal text-stone-500">lower confidence</span></h2>
                  {singles.map(({ paper, gaps: gs }, i) => (
                    <div key={paper.id ?? i} className="mt-4">
                      <h3 className="text-sm font-medium text-stone-700 dark:text-stone-300">From: {paper.title || 'Unknown paper'} <span className="text-stone-500">({paper.year ?? 'n/a'}, {paper.source || 'unknown source'})</span></h3>
                      <div className="mt-2 grid md:grid-cols-2 gap-4">{gs.map((g) => <GapCard key={g.id} {...cardProps(g)} />)}</div>
                    </div>
                  ))}
                </section>
              )}
            </div>
          )}
        </>
      )}
      {drawerGap && <GapDrawer gap={drawerGap} onClose={() => setDrawerId(null)} starred={shortlist.has(drawerGap.id)} onStar={() => shortlist.toggle(drawerGap.id)} />}
    </div>
  );
}

function Stat({ label, value }) {
  return <div className={`${card} p-4`}><p className="text-xs text-stone-500">{label}</p><p className="mt-1 text-3xl font-semibold tabular-nums">{value}</p></div>;
}

function LoadingSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading results" className="mt-6 space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20" />)}</div>
      <Skeleton className="h-64" />
      <div className="grid md:grid-cols-2 gap-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-56" />)}</div>
    </div>
  );
}
