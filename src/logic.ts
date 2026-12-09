import { PROGRAM } from './program'
import { GOALS, LEVELS } from './types'
import type { AppState, Exercise, ExerciseLog, Profile, SessionHistory, SetLog, WorkoutDay } from './types'

export const emptyState = (): AppState => ({ version: 1, logs: {}, baseline: {}, history: [] })
export const emptySet = (): SetLog => ({ weight: '', reps: '', done: false })

export const logFor = (state: AppState, ex: Exercise): ExerciseLog =>
  state.logs[ex.id] ?? { sets: Array.from({ length: ex.sets }, emptySet), note: '' }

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

/** One session per workout per date: completing again updates it. */
export function completeSession(state: AppState, day: WorkoutDay, now: Date): AppState {
  const logged = day.blocks
    .flatMap((b) => b.exercises)
    .map((ex) => ({ ex, log: logFor(state, ex) }))
    .filter(({ log }) => log.sets.some(hasData))
  if (logged.length === 0) return state
  const existing = state.history.find((h) => h.dayId === day.id && sameDate(h.completedAt, now))
  const session = {
    id: existing?.id ?? `${day.id}-${now.getTime()}`, completedAt: now.toISOString(),
    dayId: day.id, dayName: day.name,
    exercises: logged.map(({ ex, log }) => ({ id: ex.id, name: ex.name, choice: log.choice, note: log.note, sets: log.sets })),
  }
  const logs = { ...state.logs }
  const baseline = { ...state.baseline }
  for (const { ex, log } of logged) {
    logs[ex.id] = { ...log, doneOn: now.toDateString() }
    baseline[ex.id] = asTargets(log.sets, baseline[ex.id])
  }
  return { ...state, logs, baseline, history: [session, ...state.history.filter((h) => h !== existing)] }
}

/** Clears entries saved on an earlier date, so last time's numbers show as targets. */
export function rollOver(state: AppState, now: Date): AppState {
  const stale = Object.entries(state.logs).filter(([, l]) => l.doneOn && l.doneOn !== now.toDateString())
  if (stale.length === 0) return state
  const logs = { ...state.logs }
  for (const [id, log] of stale) logs[id] = { note: log.note, sets: log.sets.map(emptySet) }
  return { ...state, logs }
}

/** Saves a correction. If it is that workout's latest session, targets follow it. */
export function editSession(state: AppState, edited: SessionHistory): AppState {
  const history = state.history.map((h) => (h.id === edited.id ? edited : h))
  if (history.find((h) => h.dayId === edited.dayId)?.id !== edited.id) return { ...state, history }
  const logs = { ...state.logs }
  const baseline = { ...state.baseline }
  const date = new Date(edited.completedAt).toDateString()
  for (const e of edited.exercises) {
    const id = e.id ?? PROGRAM.flatMap((d) => d.blocks.flatMap((b) => b.exercises)).find((x) => x.name === e.name)?.id
    if (!id) continue
    baseline[id] = asTargets(e.sets)
    if (logs[id]?.doneOn === date) logs[id] = { ...logs[id], note: e.note, sets: e.sets, choice: e.choice }
  }
  return { ...state, history, logs, baseline }
}

/** Saves the goal and/or level. Picking the one already chosen clears it. */
export function setProfile(state: AppState, patch: Profile): AppState {
  const profile: Profile = { ...state.profile }
  for (const key of ['goal', 'level'] as const) {
    if (!(key in patch)) continue
    if (patch[key] === profile[key]) delete profile[key]
    else (profile as Record<string, string | undefined>)[key] = patch[key]
  }
  return { ...state, profile }
}

export const deleteSession = (state: AppState, id: string): AppState =>
  ({ ...state, history: state.history.filter((h) => h.id !== id) })

/** Clears entries and checkboxes; logged values become the new targets. Notes and set counts stay. */
export function startNewWeek(state: AppState): AppState {
  const baseline = { ...state.baseline }
  const logs: AppState['logs'] = {}
  for (const [id, log] of Object.entries(state.logs)) {
    baseline[id] = asTargets(log.sets, baseline[id])
    logs[id] = { note: log.note, sets: log.sets.map(emptySet) }
  }
  return { ...state, logs, baseline }
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const isSets = (v: unknown) =>
  Array.isArray(v) && v.every((s) => isObject(s) && typeof s.weight === 'string' && typeof s.reps === 'string')

// Older backups have no choice, so it is optional.
const isChoice = (v: unknown) => v === undefined || typeof v === 'string'

const isProfile = (v: unknown) =>
  v === undefined ||
  (isObject(v) &&
    (v.goal === undefined || GOALS.includes(v.goal as never)) &&
    (v.level === undefined || LEVELS.includes(v.level as never)))

/** Rejects files that would crash the app, since an import is saved immediately. */
export function parseBackup(text: string): AppState {
  const data: unknown = JSON.parse(text)
  const ok =
    isObject(data) && data.version === 1 &&
    isObject(data.logs) && Object.values(data.logs).every((l) => isObject(l) && isSets(l.sets) && isChoice(l.choice)) &&
    isObject(data.baseline) && Object.values(data.baseline).every(isSets) &&
    isProfile(data.profile) &&
    Array.isArray(data.history) && data.history.every((h) =>
      isObject(h) && typeof h.completedAt === 'string' && Array.isArray(h.exercises) &&
      h.exercises.every((e) => isObject(e) && isSets(e.sets) && isChoice(e.choice)))
  if (!ok) throw new Error('Not a Forge Four backup')
  return data as unknown as AppState
}
