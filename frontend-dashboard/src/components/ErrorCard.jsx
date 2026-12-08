import { btnGhost, btnPrimary, card } from './ui.jsx';

export default function ErrorCard({ error, onRetry, onLoadSaved }) {
  const rate = error.kind === 'pipeline' && (/rate limit/i.test(error.failedStage) || /rate limit/i.test(error.error));
  return (
    <div role="alert" className={`${card} max-w-xl mx-auto my-16 p-6 border-rose-300 dark:border-rose-800`}>
      <h2 className="font-semibold text-lg text-rose-700 dark:text-rose-300">
        {error.kind === 'pipeline' ? `The analysis stopped at: ${error.failedStage}` : 'Connection problem'}
      </h2>
      {error.kind === 'pipeline' ? (
        <>
          <p className="mt-3 text-sm"><span className="font-medium">Error:</span> {error.error}</p>
          {error.hint && <p className="mt-2 text-sm"><span className="font-medium">Hint:</span> {error.hint}</p>}
          {rate && <p className="mt-3 text-sm rounded-md bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100 p-3">The AI service hit a rate limit. Wait about a minute before trying again.</p>}
        </>
      ) : <p className="mt-3 text-sm">{error.message}</p>}
      <div className="mt-5 flex flex-wrap gap-2">
        <button className={btnPrimary} onClick={onRetry}>Try again</button>
        <button className={btnGhost} onClick={onLoadSaved}>Load saved results</button>
      </div>
    </div>
  );
}
