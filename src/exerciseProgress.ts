import { repRange } from './progression'
import type { Exercise, Profile, SessionHistory } from './types'

export type Unit = 'lb' | 'reps' | 'sec'

export interface ProgressPoint {
  at: number
  /** heaviest weight, or the best single set of reps or seconds */
  best: number
  /** total volume (weight × reps), or total reps or seconds */
  total: number
  /** a new personal record this session */
  pr: boolean
}

export interface ProgressSeries {
  /** the option name for either/or exercises, otherwise empty */
  label: string
  unit: Unit
  points: ProgressPoint[]
}

/** Lifts and bodyweight moves have progress to chart; runs, rounds and cool-downs do not. */
export const isTracked = (ex: Exercise) => ex.weighted || !!ex.bodyweight

/** Holds written in seconds, like "3 × 20–30s". A target that also mentions reps is charted as reps. */
const isTimed = (ex: Exercise) => /\d\s*(s|sec)\b/i.test(ex.target) && !/reps/i.test(ex.target)

const num = (v: string) => parseFloat(v)

/** Charts need one series per option for either/or exercises, since their weights cannot be compared. */
export function exerciseSeries(ex: Exercise, history: SessionHistory[], profile: Profile): ProgressSeries[] {
  if (!isTracked(ex)) return []
  const lifted = ex.weighted && !ex.bodyweight
  const unit: Unit = lifted ? 'lb' : isTimed(ex) ? 'sec' : 'reps'
  const [lo] = repRange(ex, profile)
  const oldest = [...history].sort((a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime())

  const build = (choice?: string): ProgressPoint[] => {
    let record = 0
    const points: ProgressPoint[] = []
    for (const h of oldest) {
      const e = h.exercises.find((x) => (x.id ? x.id === ex.id : x.name === ex.name))
      if (!e || (ex.options && e.choice !== choice)) continue
      const sets = e.sets
        .map((s) => ({ w: num(s.weight), r: num(s.reps) }))
        .filter((s) => (lifted ? s.w > 0 && s.r > 0 : s.r > 0))
      if (sets.length === 0) continue
      const best = lifted ? Math.max(...sets.map((s) => s.w)) : Math.max(...sets.map((s) => s.r))
      const total = lifted ? sets.reduce((sum, s) => sum + s.w * s.r, 0) : sets.reduce((sum, s) => sum + s.r, 0)
      // A weight only counts toward a record when it was lifted for at least the bottom of the rep range.
      const counted = lifted ? Math.max(0, ...sets.filter((s) => s.r >= lo).map((s) => s.w)) : best
      const pr = counted > record
      if (pr) record = counted
      points.push({ at: new Date(h.completedAt).getTime(), best, total, pr })
    }
    return points
  }

  if (ex.options) return ex.options.map((o) => ({ label: o, unit, points: build(o) }))
  return [{ label: '', unit, points: build() }]
}
