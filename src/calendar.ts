import type { AppState, SessionHistory } from './types'

/** The order workouts are done in, on no particular weekday. Other days in the program are extras. */
export const ROTATION = ['d1', 'd2', 'd3']

/** A local calendar date as YYYY-MM-DD. */
export const dateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

/** The most recently completed workout that is part of the rotation. */
export const lastInRotation = (history: SessionHistory[]): SessionHistory | undefined =>
  history.filter((h) => ROTATION.includes(h.dayId))
    .sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt))[0]

/** The workout after the last one completed. Extras and skipped days don't move it. */
export function nextWorkout(history: SessionHistory[]): string {
  const last = lastInRotation(history)
  return last ? ROTATION[(ROTATION.indexOf(last.dayId) + 1) % ROTATION.length] : ROTATION[0]
}

export const toggleBoxing = (state: AppState, key: string): AppState => {
  const days = state.boxing ?? []
  return { ...state, boxing: days.includes(key) ? days.filter((d) => d !== key) : [...days, key] }
}

/** The month's dates in Monday-first order, padded with blanks before the 1st. */
export function monthCells(year: number, month: number): (Date | null)[] {
  const blanks = (new Date(year, month, 1).getDay() + 6) % 7
  const length = new Date(year, month + 1, 0).getDate()
  return [...Array<null>(blanks).fill(null), ...Array.from({ length }, (_, i) => new Date(year, month, i + 1))]
}
