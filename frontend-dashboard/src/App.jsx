import { Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Results from './pages/Results.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { useTheme } from './hooks/useTheme.js';
import { USE_MOCK } from './api.js';

export default function App() {
  const [theme, toggle] = useTheme();
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-stone-200 dark:border-stone-800 bg-white/80 dark:bg-stone-900/80 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <Link to="/" className="font-serif text-lg font-semibold tracking-tight">
            Inteli<span className="text-indigo-600 dark:text-indigo-400">Research</span> AI
          </Link>
          <div className="flex items-center gap-2">
            {USE_MOCK && <span className="text-xs rounded-full bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200 px-2 py-0.5">Mock data</span>}
            <button onClick={toggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="rounded-md border border-stone-300 dark:border-stone-700 px-3 py-1.5 text-sm hover:bg-stone-100 dark:hover:bg-stone-800">
              {theme === 'dark' ? '☀ Light' : '☾ Dark'}
            </button>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/results" element={<Results />} />
            <Route path="*" element={<div className="p-10 text-center">Page not found. <Link className="underline" to="/">Go home</Link></div>} />
          </Routes>
        </ErrorBoundary>
      </main>
      <footer className="text-center text-xs text-stone-500 dark:text-stone-400 py-6">Papers retrieved from arXiv. Suggestions are AI-assisted.</footer>
    </div>
  );
}
