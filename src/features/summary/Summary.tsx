import type { SummaryProps } from "../../contracts";
import { Panel } from "../../ui";

const W = 140;
const H = 40;
const x = (i: number) => 4 + (i * (W - 8)) / 6;
const y = (m: number) => 4 + ((5 - m) * (H - 8)) / 4;

/** In `moods`, 0 means no check-ins that day (not a mood); such days are gaps. */
export function trendText(moods: number[]): string {
  const pts = moods.map((m, i) => ({ m, i })).filter((p) => p.m > 0);
  if (pts.length === 0) return "No mood data this week.";
  const fmt = (m: number) => m.toFixed(1);
  if (pts.length === 1) return `Only one day of mood data: ${fmt(pts[0].m)} of 5. Not enough for a trend.`;
  const first = pts[0].m;
  const last = pts[pts.length - 1].m;
  const dir = last > first ? "rising" : last < first ? "falling" : "steady";
  return `Mood ${dir}: ${fmt(first)} to ${fmt(last)} of 5 across ${pts.length} of 7 days with check-ins.`;
}

function Sparkline({ moods }: { moods: number[] }) {
  const runs: { m: number; i: number }[][] = [];
  moods.forEach((m, i) => {
    if (m <= 0) return;
    if (i > 0 && moods[i - 1] > 0) runs[runs.length - 1].push({ m, i });
    else runs.push([{ m, i }]);
  });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-10 w-36 text-ember" aria-hidden="true" focusable="false">
      {runs.map((r) =>
        r.length === 1 ? (
          <circle key={r[0].i} cx={x(r[0].i)} cy={y(r[0].m)} r="3" fill="currentColor" />
        ) : (
          <polyline key={r[0].i} points={r.map((p) => `${x(p.i)},${y(p.m)}`).join(" ")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        ),
      )}
    </svg>
  );
}

export function Summary({ summary }: SummaryProps) {
  const text = trendText(summary.moods);
  return (
    <Panel aria-label="Summary" className="flex flex-wrap items-center gap-6">
      <p className="font-display text-3xl">
        {summary.count} <span className="font-sans text-sm text-muted">{summary.count === 1 ? "check-in today" : "check-ins today"}</span>
      </p>
      <p className="font-display text-3xl">
        {summary.openBlockers} <span className="font-sans text-sm text-muted">{summary.openBlockers === 1 ? "open blocker" : "open blockers"}</span>
      </p>
      <div className="flex flex-col gap-1">
        <Sparkline moods={summary.moods} />
        <p className="text-sm text-muted">{text}</p>
      </div>
    </Panel>
  );
}
