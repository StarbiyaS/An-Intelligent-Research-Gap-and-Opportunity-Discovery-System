import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement, LineElement, RadialLinearScale, Filler, Tooltip, Legend } from 'chart.js';
import { Bar, Bubble, Radar } from 'react-chartjs-2';
import { SCORE_TYPES, fmt, gapName, num, truncate, isRecurring } from '../utils.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, RadialLinearScale, Filler, Tooltip, Legend);

const isDark = () => document.documentElement.classList.contains('dark');
const tick = () => (isDark() ? '#d6d3d1' : '#44403c');
const grid = () => (isDark() ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)');
const SWEET = 7;

const sweetSpot = {
  id: 'sweetSpot',
  beforeDatasetsDraw(chart) {
    const { ctx, scales: { x, y } } = chart;
    ctx.save();
    ctx.fillStyle = 'rgba(22,163,74,0.12)';
    ctx.fillRect(x.getPixelForValue(SWEET), y.getPixelForValue(10), x.getPixelForValue(10) - x.getPixelForValue(SWEET), y.getPixelForValue(SWEET) - y.getPixelForValue(10));
    ctx.fillStyle = 'rgba(22,163,74,0.9)';
    ctx.font = '11px system-ui';
    ctx.fillText('Sweet spot', x.getPixelForValue(SWEET) + 6, y.getPixelForValue(10) + 14);
    ctx.restore();
  },
};

export function OverallBar({ gaps, selectedId, onSelect }) {
  const data = {
    labels: gaps.map((g) => truncate(gapName(g), 32)),
    datasets: [{
      label: 'Overall score',
      data: gaps.map((g) => num(g.overallScore) ?? 0),
      backgroundColor: gaps.map((g) => (g.id === selectedId ? '#4f46e5' : isRecurring(g) ? '#818cf8' : '#a8a29e')),
      borderRadius: 4,
    }],
  };
  const options = {
    indexAxis: 'y', responsive: true, maintainAspectRatio: false,
    onClick: (_, els) => els[0] && onSelect(gaps[els[0].index].id),
    scales: { x: { min: 0, max: 10, ticks: { color: tick() }, grid: { color: grid() } }, y: { ticks: { color: tick() }, grid: { display: false } } },
    plugins: { legend: { display: false }, tooltip: { callbacks: { title: (i) => gapName(gaps[i[0].dataIndex]), label: (i) => `Overall: ${fmt(gaps[i.dataIndex].overallScore)}${isRecurring(gaps[i.dataIndex]) ? '' : ' (single paper)'}` } } },
  };
  return <div style={{ height: Math.max(180, gaps.length * 34) }}><Bar data={data} options={options} aria-hidden="true" /></div>;
}

export function ImpactFeasibility({ gaps, onSelect }) {
  const pts = gaps.filter((g) => num(g.feasibilityScore) != null && num(g.impactScore) != null);
  const data = {
    datasets: [{
      label: 'Gaps',
      data: pts.map((g) => ({ x: g.feasibilityScore, y: g.impactScore, r: 5 + Math.min(20, Math.sqrt(num(g.evidenceCount) ?? 1) * 4) })),
      backgroundColor: pts.map((g) => (isRecurring(g) ? 'rgba(79,70,229,0.55)' : 'rgba(120,113,108,0.5)')),
      borderColor: pts.map((g) => (isRecurring(g) ? '#4f46e5' : '#78716c')),
    }],
  };
  const options = {
    responsive: true, maintainAspectRatio: false,
    onClick: (_, els) => els[0] && onSelect(pts[els[0].index].id),
    scales: {
      x: { min: 0, max: 10, title: { display: true, text: 'Feasibility', color: tick() }, ticks: { color: tick() }, grid: { color: grid() } },
      y: { min: 0, max: 10, title: { display: true, text: 'Impact', color: tick() }, ticks: { color: tick() }, grid: { color: grid() } },
    },
    plugins: { legend: { display: false }, tooltip: { callbacks: { label: (i) => { const g = pts[i.dataIndex]; return [truncate(gapName(g), 60), `Feasibility ${fmt(g.feasibilityScore)}, Impact ${fmt(g.impactScore)}, ${g.evidenceCount ?? 0} mentions`]; } } } },
  };
  return <div className="h-72"><Bubble data={data} options={options} plugins={[sweetSpot]} aria-hidden="true" /></div>;
}

export function GapRadar({ gap }) {
  const data = {
    labels: SCORE_TYPES.map((t) => t.label),
    datasets: [{ label: 'Scores', data: SCORE_TYPES.map((t) => num(gap[t.key]) ?? 0), backgroundColor: 'rgba(79,70,229,0.2)', borderColor: '#4f46e5', pointBackgroundColor: SCORE_TYPES.map((t) => t.color), pointRadius: 5 }],
  };
  const options = {
    responsive: true, maintainAspectRatio: false,
    scales: { r: { min: 0, max: 10, ticks: { stepSize: 2, color: tick(), backdropColor: 'transparent' }, grid: { color: grid() }, angleLines: { color: grid() }, pointLabels: { color: SCORE_TYPES.map((t) => t.color), font: { weight: 'bold' } } } },
    plugins: { legend: { display: false }, tooltip: { callbacks: { label: (i) => `${i.label}: ${fmt(gap[SCORE_TYPES[i.dataIndex].key])}` } } },
  };
  return <div className="h-64"><Radar data={data} options={options} aria-hidden="true" /></div>;
}
