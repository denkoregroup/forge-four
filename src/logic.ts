import type { AppState, Exercise, ExerciseLog, SetLog, WorkoutDay } from './types'

export const emptyState = (): AppState => ({ version: 1, logs: {}, baseline: {}, history: [] })
export const emptySet = (): SetLog => ({ weight: '', reps: '', done: false })

export const logFor = (state: AppState, ex: Exercise): ExerciseLog =>
  state.logs[ex.id] ?? { sets: Array.from({ length: ex.sets }, emptySet), note: '' }

/** Checking off an empty field accepts last time's value. */
export function toggleSet(set: SetLog, ghost: SetLog | undefined): SetLog {
  if (set.done) return { ...set, done: false }
  return { weight: set.weight || ghost?.weight || '', reps: set.reps || ghost?.reps || '', done: true }
}

export function completeSession(state: AppState, day: WorkoutDay, now: Date): AppState {
  const exercises = day.blocks
    .flatMap((b) => b.exercises)
    .map((ex) => {
      const log = logFor(state, ex)
      return { name: ex.name, note: log.note, sets: log.sets.filter((s) => s.done || s.weight || s.reps) }
    })
    .filter((e) => e.sets.length > 0)
  if (exercises.length === 0) return state
  const session = {
    id: `${day.id}-${now.getTime()}`, completedAt: now.toISOString(),
    dayId: day.id, dayName: day.name, exercises,
  }
  return { ...state, history: [session, ...state.history] }
}

/** Clears entries and checkboxes; logged values become the new targets. Notes and set counts stay. */
export function startNewWeek(state: AppState): AppState {
  const baseline = { ...state.baseline }
  const logs: AppState['logs'] = {}
  for (const [id, log] of Object.entries(state.logs)) {
    baseline[id] = log.sets.map((s, i) => ({
      weight: s.weight || baseline[id]?.[i]?.weight || '',
      reps: s.reps || baseline[id]?.[i]?.reps || '',
      done: false,
    }))
    logs[id] = { note: log.note, sets: log.sets.map(emptySet) }
  }
  return { ...state, logs, baseline }
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const isSets = (v: unknown) =>
  Array.isArray(v) && v.every((s) => isObject(s) && typeof s.weight === 'string' && typeof s.reps === 'string')

/** Rejects files that would crash the app, since an import is saved immediately. */
export function parseBackup(text: string): AppState {
  const data: unknown = JSON.parse(text)
  const ok =
    isObject(data) && data.version === 1 &&
    isObject(data.logs) && Object.values(data.logs).every((l) => isObject(l) && isSets(l.sets)) &&
    isObject(data.baseline) && Object.values(data.baseline).every(isSets) &&
    Array.isArray(data.history) && data.history.every((h) =>
      isObject(h) && typeof h.completedAt === 'string' && Array.isArray(h.exercises) &&
      h.exercises.every((e) => isObject(e) && isSets(e.sets)))
  if (!ok) throw new Error('Not a Forge Four backup')
  return data as unknown as AppState
}
