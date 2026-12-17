import { nextWorkout } from './calendar'
import { exerciseSeries, type Unit } from './exerciseProgress'
import { PROGRAM, PROGRAM_PROFILE } from './program'
import type { SessionHistory, WorkoutDay } from './types'

export interface Gain {
  name: string
  from: number
  to: number
  unit: Unit
  /** also the best ever */
  pr: boolean
}

/** What a finished session beat since the last time, and which workout comes after it. */
export function summarize(day: WorkoutDay, session: SessionHistory, history: SessionHistory[]) {
  const at = Date.parse(session.completedAt)
  const upTo = history.filter((h) => Date.parse(h.completedAt) <= at)
  const gains: Gain[] = day.blocks.flatMap((b) => b.exercises).flatMap((ex) =>
    exerciseSeries(ex, upTo, PROGRAM_PROFILE).flatMap((series) => {
      const i = series.points.findIndex((p) => p.at === at)
      const now = series.points[i]
      const before = series.points[i - 1]
      if (!now || !before || now.best <= before.best) return []
      return [{ name: series.label || ex.name, from: before.best, to: now.best, unit: series.unit, pr: now.pr }]
    }))
  return { gains, next: PROGRAM.find((d) => d.id === nextWorkout(history))!.name }
}
