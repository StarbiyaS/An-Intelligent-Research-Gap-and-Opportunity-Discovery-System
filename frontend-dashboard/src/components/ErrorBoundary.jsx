import { Component } from 'react';
export default class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(e) { console.error(e); }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert" className="max-w-lg mx-auto my-16 p-6 rounded-xl border border-rose-300 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-800">
        <h2 className="font-semibold text-lg">Something went wrong on this page</h2>
        <p className="text-sm mt-2 text-stone-700 dark:text-stone-300">Try reloading. Your shortlist is saved in this browser.</p>
        <button onClick={() => location.reload()} className="mt-4 rounded-md bg-indigo-600 text-white px-4 py-2 text-sm">Reload</button>
      </div>
    );
  }
}
