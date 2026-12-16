export type BlockKind = 'skill' | 'strength' | 'conditioning'

export interface Exercise {
  id: string
  name: string
  target: string
  sets: number
  /** false for runs, rounds and other work with no load */
  weighted: boolean
  /** weight field is only for added load, hidden until asked for */
  bodyweight?: boolean
  /** either/or moves: the choices to pick from */
  options?: string[]
}

export interface WorkoutBlock {
  title: string
  kind: BlockKind
  exercises: Exercise[]
}

export interface WorkoutDay {
  id: string
  /** Date.getDay() value */
  weekday: number
  label: string
  name: string
  blocks: WorkoutBlock[]
}

export interface SetLog {
  weight: string
  reps: string
  done: boolean
}

export interface ExerciseLog {
  sets: SetLog[]
  note: string
  /** which option was done, for either/or exercises */
  choice?: string
  /** local date this entry was saved to history; it clears on a later day */
  doneOn?: string
}

export interface SessionHistory {
  id: string
  completedAt: string
  dayId: string
  dayName: string
  exercises: { id?: string; name: string; choice?: string; note: string; sets: SetLog[] }[]
}

export const GOALS = ['strength', 'muscle', 'fat-loss', 'general'] as const
export const LEVELS = ['beginner', 'intermediate', 'advanced'] as const
export type Goal = (typeof GOALS)[number]
export type Level = (typeof LEVELS)[number]

/** What a program is built for. It belongs to the program and changes only when the program does. */
export interface Profile {
  goal: Goal
  level: Level
}

export interface AppState {
  version: 1
  /** this week's entries, by exercise id */
  logs: Record<string, ExerciseLog>
  /** last logged values, shown as placeholders */
  baseline: Record<string, SetLog[]>
  history: SessionHistory[]
  /** local dates (YYYY-MM-DD) with a boxing session; absent in older data */
  boxing?: string[]
  /** the first workouts have been added once; see seed.ts */
  seeded?: boolean
}
