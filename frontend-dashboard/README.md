# InteliResearch AI – Frontend

React + Vite + Tailwind CSS + Axios + Chart.js + React Router frontend for the InteliResearch AI Spring Boot backend.

## Install and run

```bash
cd frontend
npm install
cp .env.example .env   # optional
npm run dev            # http://localhost:5173
```

Build for production with `npm run build` (output in `dist/`).

## Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:8080` | Backend URL. In dev it is the proxy target; in a production build the browser calls it directly. |
| `VITE_USE_MOCK` | `false` | `true` uses `src/mockData.js` (5 sample gaps) so the UI works with no backend. PDF download is disabled in mock mode. |

## How the proxy works

In `npm run dev`, the app calls relative URLs like `/api/papers/...`. Vite's dev server (see `vite.config.js`) forwards every `/api` request to `VITE_API_BASE_URL`. The browser only talks to `localhost:5173`, so there are no CORS problems. The proxy timeout is 20 minutes because the full pipeline is slow.

In a production build there is no proxy: requests go to `VITE_API_BASE_URL`, so the backend must allow CORS from the site's origin (or serve both from the same host).

## Structure

- `src/api.js` – `runPipeline`, `getGaps`, `getAllPapers`, `downloadReport`, error normalisation
- `src/mockData.js` – sample data
- `src/utils.js` – business rules (recurring = 2+ papers, sorting, grouping, score colours)
- `src/pages/Home.jsx` – search, examples, previous topics
- `src/pages/Results.jsx` – running state, error handling, dashboard, filters, tabs
- `src/components/` – charts, gap card, detail drawer, shortlist, loading view

The shortlist is stored in `localStorage` under `inteliresearch:shortlist:<topic>`.
