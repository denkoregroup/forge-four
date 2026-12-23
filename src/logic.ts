import { PROGRAM } from './program'
import type { AppState, Exercise, ExerciseLog, SessionHistory, SetLog, WorkoutDay } from './types'

export const emptyState = (): AppState => ({ version: 1, logs: {}, baseline: {}, history: [] })
export const emptySet = (): SetLog => ({ weight: '', reps: '', done: false })

export const logFor = (state: AppState, ex: Exercise): ExerciseLog =>
  state.logs[ex.id] ?? { sets: Array.from({ length: ex.sets }, emptySet), note: '' }

/** Whether an exercise card is folded. Left alone, it folds once every set is done, but not while a picker is open. */
export const isCollapsed = (folded: boolean | null, allDone: boolean, pickerOpen: boolean) => folded ?? (allDone && !pickerOpen)

/** Entering reps (or time) is what marks a set done; clearing them unmarks it. */
export const setReps = (set: SetLog, reps: string): SetLog => ({ ...set, reps, done: reps.trim() !== '' })

/** Checking off an empty field accepts last time's value, or the set above it if there is no history. */
export function toggleSet(set: SetLog, ghost: SetLog | undefined, previous?: SetLog): SetLog {
  if (set.done) return { ...set, done: false }
  return {
    weight: set.weight || ghost?.weight || previous?.weight || '',
    reps: set.reps || ghost?.reps || previous?.reps || '',
    done: true,
  }
}

const hasData = (s: SetLog) => s.done || !!s.weight || !!s.reps
export const loggedSets = (sets: SetLog[]) => sets.filter(hasData)

const asTargets = (sets: SetLog[], old: SetLog[] = []): SetLog[] =>
  sets.map((s, i) => ({ weight: s.weight || old[i]?.weight || '', reps: s.reps || old[i]?.reps || '', done: false }))

const sameDate = (iso: string, date: Date) => new Date(iso).toDateString() === date.toDateString()

const exercisesOf = (day: WorkoutDay) => day.blocks.flatMap((b) => b.exercises)
const hasDone = (log: ExerciseLog | undefined) => !!log?.sets.some((s) => s.done)

export const sessionToday = (state: AppState, dayId: string, now: Date) =>
  state.history.find((h) => h.dayId === dayId && sameDate(h.completedAt, now))

/** Whether any set of this workout has been checked today. */
export const startedToday = (state: AppState, day: WorkoutDay, now: Date) =>
  exercisesOf(day).some((ex) => state.logs[ex.id]?.doneOn === now.toDateString() && hasDone(state.logs[ex.id]))

/** Creates or updates today's session from the sets checked today. One per workout per date. */
export function saveToday(state: AppState, day: WorkoutDay, now: Date): AppState {
  if (!startedToday(state, day, now)) return state
  const existing = sessionToday(state, day.id, now)
  const exercises = exercisesOf(day).flatMap((ex) => {
    const log = state.logs[ex.id]
    // An exercise not touched today keeps whatever the session already has for it.
    if (log?.doneOn !== now.toDateString()) return existing?.exercises.filter((e) => idOf(e) === ex.id) ?? []
    return hasDone(log) ? [{ id: ex.id, name: ex.name, choice: log.choice, note: log.note, sets: log.sets }] : []
  })
  const session = {
    id: existing?.id ?? `${day.id}-${now.getTime()}`, completedAt: now.toISOString(),
    dayId: day.id, dayName: day.name, exercises,
  }
  return { ...state, history: [session, ...state.history.filter((h) => h !== existing)] }
}

export const removeToday = (state: AppState, dayId: string, now: Date): AppState =>
  ({ ...state, history: state.history.filter((h) => h !== sessionToday(state, dayId, now)) })

/**
 * Stores a change to one exercise and keeps today's session in step. It never creates or removes
 * the session, since the person is asked about that first.
 */
export function logExercise(state: AppState, day: WorkoutDay, id: string, log: ExerciseLog, now: Date): AppState {
  const next = { ...state, logs: { ...state.logs, [id]: { ...log, doneOn: now.toDateString() } } }
  return sessionToday(next, day.id, now) ? saveToday(next, day, now) : next
}

/** Clears entries saved on an earlier date, so last time's numbers show as targets. */
export function rollOver(state: AppState, now: Date): AppState {
  const stale = Object.entries(state.logs).filter(([, l]) => l.doneOn && l.doneOn !== now.toDateString())
  if (stale.length === 0) return state
  const logs = { ...state.logs }
  const baseline = { ...state.baseline }
  for (const [id, log] of stale) {
    if (hasDone(log)) baseline[id] = asTargets(log.sets, baseline[id])
    logs[id] = { note: log.note, sets: log.sets.map(emptySet) }
  }
  return { ...state, logs, baseline }
}

// Sessions saved by the first version have no exercise ids, only names.
const idOf = (e: SessionHistory['exercises'][number]) =>
  e.id ?? PROGRAM.flatMap((d) => d.blocks.flatMap((b) => b.exercises)).find((x) => x.name === e.name)?.id

/** Saves a correction. If it is that workout's latest session, targets follow it. */
export function editSession(state: AppState, edited: SessionHistory): AppState {
  const history = state.history.map((h) => (h.id === edited.id ? edited : h))
  if (history.find((h) => h.dayId === edited.dayId)?.id !== edited.id) return { ...state, history }
  const logs = { ...state.logs }
  const baseline = { ...state.baseline }
  const date = new Date(edited.completedAt).toDateString()
  for (const e of edited.exercises) {
    const id = idOf(e)
    if (!id) continue
    baseline[id] = asTargets(e.sets)
    if (logs[id]?.doneOn === date) logs[id] = { ...logs[id], note: e.note, sets: e.sets, choice: e.choice }
  }
  return { ...state, history, logs, baseline }
}

/** Removes a session, clears its entries, and rebuilds its exercises' targets from the sessions that are left. */
export function deleteSession(state: AppState, id: string): AppState {
  const history = state.history.filter((h) => h.id !== id)
  const oldestFirst = [...history].sort((a, b) => Date.parse(a.completedAt) - Date.parse(b.completedAt))
  const baseline = { ...state.baseline }
  const logs = { ...state.logs }
  const session = state.history.find((h) => h.id === id)
  for (const removed of session?.exercises ?? []) {
    const exId = idOf(removed)
    if (!exId) continue
    const log = logs[exId]
    if (log?.doneOn === new Date(session!.completedAt).toDateString()) logs[exId] = { note: log.note, sets: log.sets.map(emptySet) }
    // An empty list, not a missing key: data with no keys at all looks new and gets the first workouts again.
    baseline[exId] = oldestFirst
      .flatMap((h) => h.exercises.filter((e) => idOf(e) === exId))
      .reduce<SetLog[]>((old, e) => asTargets(e.sets, old), [])
  }
  return { ...state, history, logs, baseline }
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const isSets = (v: unknown) =>
  Array.isArray(v) && v.every((s) => isObject(s) && typeof s.weight === 'string' && typeof s.reps === 'string')

// Older backups have no choice, so it is optional.
const isChoice = (v: unknown) => v === undefined || typeof v === 'string'

/** Rejects files that would crash the app, since an import is saved immediately. */
export function parseBackup(text: string): AppState {
  const data: unknown = JSON.parse(text)
  const ok =
    isObject(data) && data.version === 1 &&
    isObject(data.logs) && Object.values(data.logs).every((l) => isObject(l) && isSets(l.sets) && isChoice(l.choice)) &&
    (data.boxing === undefined || (Array.isArray(data.boxing) && data.boxing.every((d) => typeof d === 'string'))) &&
    isObject(data.baseline) && Object.values(data.baseline).every(isSets) &&
    Array.isArray(data.history) && data.history.every((h) =>
      isObject(h) && typeof h.completedAt === 'string' && !Number.isNaN(Date.parse(h.completedAt)) && Array.isArray(h.exercises) &&
      h.exercises.every((e) => isObject(e) && isSets(e.sets) && isChoice(e.choice)))
  if (!ok) throw new Error('Not a Forge Four backup')
  return data as unknown as AppState
}
