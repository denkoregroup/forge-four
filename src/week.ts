import type { SessionHistory } from './types'

/** The workouts that make up a week, in the order to do them. Other days in the program are optional. */
export const WEEK_PLAN = ['d1', 'd2', 'd3']

/** Midnight at the start of the Monday of this date's week. */
export function weekStart(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - ((date.getDay() + 6) % 7))
}

/** Ids of the workouts saved to history since Monday. */
export function doneThisWeek(history: SessionHistory[], now: Date): Set<string> {
  const from = weekStart(now).getTime()
  return new Set(history.filter((h) => new Date(h.completedAt).getTime() >= from).map((h) => h.dayId))
}

/** The first planned workout not done yet, or nothing once the week is finished. */
export const nextInWeek = (done: Set<string>): string | undefined => WEEK_PLAN.find((id) => !done.has(id))
