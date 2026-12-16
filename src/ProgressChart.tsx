import { useState } from 'react'
import type { ProgressPoint, Unit } from './exerciseProgress'

const W = 320
const H = 120
const PAD = { l: 38, r: 10, t: 10, b: 20 }

const day = (at: number) => new Date(at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
const fmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1))

/** A small line chart. Tap a dot to read its value. Gold dots are personal records. */
export default function ProgressChart({ title, unit, points, pick }: { title: string; unit: string; points: ProgressPoint[]; pick: (p: ProgressPoint) => number }) {
  const [selected, setSelected] = useState<number | null>(null)
  const values = points.map(pick)
  const lo = Math.min(...values)
  const hi = Math.max(...values)
  const span = hi - lo || Math.max(1, hi * 0.2)
  const min = lo - span * 0.1
  const max = hi + span * 0.1
  const t0 = points[0].at
  const t1 = points[points.length - 1].at
  const x = (at: number) => (t1 === t0 ? (PAD.l + W - PAD.r) / 2 : PAD.l + ((at - t0) / (t1 - t0)) * (W - PAD.l - PAD.r))
  const y = (v: number) => PAD.t + (1 - (v - min) / (max - min)) * (H - PAD.t - PAD.b)
  const shown = points[selected ?? points.length - 1]
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(p.at).toFixed(1)} ${y(values[i]).toFixed(1)}`).join(' ')

  return (
    <figure className="rounded-xl border border-line bg-bg2 p-3">
      <figcaption className="mb-1 flex items-baseline justify-between text-sm">
        <span className="font-bold">{title}</span>
        <span className="tabular-nums text-fg/80" role="status">
          {fmt(pick(shown))} {unit} · {day(shown.at)}{shown.pr ? ' · record' : ''}
        </span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${title}, ${points.length} sessions, from ${fmt(values[0])} to ${fmt(values[values.length - 1])} ${unit}`}>
        {[lo, hi].map((v, i) => (
          <g key={i}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} stroke="var(--color-line)" strokeWidth="1" />
            <text x={PAD.l - 6} y={y(v) + 4} textAnchor="end" fontSize="10" fill="var(--color-muted)">{fmt(v)}</text>
          </g>
        ))}
        <text x={PAD.l} y={H - 4} fontSize="10" fill="var(--color-muted)">{day(t0)}</text>
        {t1 !== t0 && <text x={W - PAD.r} y={H - 4} textAnchor="end" fontSize="10" fill="var(--color-muted)">{day(t1)}</text>}
        {points.length > 1 && <path d={line} fill="none" stroke="var(--color-ember)" strokeWidth="2" strokeLinejoin="round" />}
        {points.map((p, i) => (
          <g key={p.at + ':' + i} onClick={() => setSelected(i)} className="cursor-pointer">
            <circle cx={x(p.at)} cy={y(values[i])} r="14" fill="transparent" />
            <circle cx={x(p.at)} cy={y(values[i])} r={p.pr ? 5 : 4} fill={p.pr ? 'var(--color-gold)' : 'var(--color-ember)'} stroke="var(--color-bg2)" strokeWidth="2" />
          </g>
        ))}
      </svg>
    </figure>
  )
}

export const unitLabel = (u: Unit) => (u === 'lb' ? 'lb' : u === 'sec' ? 'sec' : 'reps')
