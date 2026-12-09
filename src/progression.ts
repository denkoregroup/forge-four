import { PROGRESSION as P } from './progressionSettings'
import type { Exercise, ExerciseLog, Profile, SessionHistory } from './types'

export interface Suggestion {
  weight: number
  /** set when the advice is to do fewer sets */
  sets?: number
  reason: string
}

const DAY = 86_400_000
const round = (v: number) => Math.round(v / P.incrementLb) * P.incrementLb
const lighter = (w: number, percent: number) => Math.max(P.incrementLb, round(w * (1 - percent / 100)))

/** The program's own range if it has one, otherwise the goal's. */
export function repRange(ex: Exercise, profile: Profile): [number, number] {
  const m = ex.target.match(/×\s*(\d+)(?:–(\d+))?/)
  if (m) {
    const lo = Number(m[1])
    return [lo, m[2] ? Number(m[2]) : lo]
  }
  return P.repRange[profile.goal]
}

interface Past {
  at: number
  /** heaviest weight used */
  weight: number
  /** reps of the work sets, which leaves out lighter warm-up sets */
  reps: number[]
  /** every set with numbers, warm-ups included */
  total: number
}

/** This exercise's past sessions with numbers, newest first. Either/or exercises only count the same option. */
function past(ex: Exercise, history: SessionHistory[], choice?: string): Past[] {
  return history
    .flatMap((h) => {
      const e = h.exercises.find((x) => (x.id ? x.id === ex.id : x.name === ex.name))
      if (!e || (ex.options && e.choice !== choice)) return []
      const sets = e.sets
        .map((s) => ({ w: parseFloat(s.weight), r: parseFloat(s.reps) }))
        .filter((s) => s.w > 0 && Number.isFinite(s.r))
      if (sets.length === 0) return []
      const weight = Math.max(...sets.map((s) => s.w))
      return [{ at: new Date(h.completedAt).getTime(), weight, reps: sets.filter((s) => s.w >= weight * P.workSetFraction).map((s) => s.r), total: sets.length }]
    })
    .sort((a, b) => b.at - a.at)
}

/** A next weight for a lifted exercise, with a short reason. It never changes anything by itself. */
export function suggest(ex: Exercise, history: SessionHistory[], profile: Profile, now: Date, choice?: string): Suggestion | null {
  if (!ex.weighted || ex.bodyweight) return null
  if (ex.options && !choice) return null
  const entries = past(ex, history, choice)
  const last = entries[0]
  if (!last) return null

  const [lo, hi] = repRange(ex, profile)
  const w = last.weight
  const days = Math.floor((now.getTime() - last.at) / DAY)
  const T = P.timeOff

  if (days >= T.muchLighterFromDays) {
    return { weight: lighter(w, T.muchLighterPercent), reason: `${Math.round(days / 7)} weeks off · start about ${T.muchLighterPercent}% lighter and build back` }
  }
  if (days >= T.lighterFromDays) {
    return { weight: lighter(w, T.lighterPercent), reason: `${Math.round(days / 7)} weeks off · start about ${T.lighterPercent}% lighter` }
  }
  if (days >= T.fewerSetsFromDays) {
    return { weight: w, sets: Math.max(1, ex.sets - 1), reason: `${Math.round(days / 7)} weeks off · same weight, one fewer set` }
  }

  // The first session back after a long break: climb toward the old weight over two weeks.
  const before = entries[1]
  if (before && days < T.rampDays && (last.at - before.at) / DAY >= T.muchLighterFromDays) {
    const target = Math.min(before.weight, round(before.weight * (1 - T.muchLighterPercent / 200)))
    if (target > w) return { weight: target, reason: 'Building back up after time off' }
  }

  const pct = Math.min(P.maxStepPercent, P.stepPercent[profile.level])
  const missed = (p: Past) => p.reps.some((r) => r < lo)
  const recent = entries.slice(0, P.missesToLower)
  if (recent.length === P.missesToLower && recent.every(missed)) {
    return { weight: Math.max(P.incrementLb, Math.min(w - P.incrementLb, round(w * (1 - pct / 100)))), reason: `Under ${lo} reps in ${P.missesToLower} sessions in a row · ease back` }
  }
  if (missed(last)) return { weight: w, reason: `A set was under ${lo} reps · hold ${w} lb and aim for ${lo}+` }
  if (last.total >= ex.sets && last.reps.length >= Math.min(2, ex.sets) && last.reps.every((r) => r >= hi)) {
    const next = Math.max(w + P.incrementLb, round(w * (1 + pct / 100)))
    return { weight: next, reason: `Every set hit ${hi} reps · up ${next - w} lb` }
  }
  return { weight: w, reason: `Same weight · aim for ${hi} reps on every set` }
}

/** Fills the suggested weight into sets that have none. The person can still change anything. */
export const applySuggestion = (log: ExerciseLog, s: Suggestion): ExerciseLog => ({
  ...log,
  sets: log.sets.map((x) => (x.weight ? x : { ...x, weight: String(s.weight) })),
})
