import type { AppState, SessionHistory, SetLog } from './types'

// The first workouts, from the backups of Dec 8 and Dec 11, so they never need retyping.
// Temporary: remove once saved data syncs to an account.

/** "15x10" is 15 lb for 10 reps; "10" is 10 reps (or seconds) with no weight. */
const sets = (...list: string[]): SetLog[] =>
  list.map((s) => {
    const [a, b] = s.split('x')
    return { weight: b ? a : '', reps: b ?? a, done: true }
  })

const entry = (id: string, name: string, done: SetLog[], choice?: string, note = '') =>
  ({ id, name, choice, note, sets: done })

// Newest first, the same order the app keeps.
export const SEED_HISTORY: SessionHistory[] = [
  {
    id: 'd2-1796967607077', completedAt: '2026-12-11T05:40:07.077Z', dayId: 'd2', dayName: 'Upper Pull & Muscle-Up',
    exercises: [
      entry('d2-c2b', 'Chest-to-Bar Pull-Ups / Banded Muscle-Up Transitions', sets('6', '6', '4', '4'), 'Chest-to-Bar Pull-Ups'),
      entry('d2-hang', 'False-Grip Dead Hangs / Scapular Pulls', sets('17', '15', '10'), 'False-Grip Dead Hangs'),
      entry('d2-pullup', 'Weighted Pull-Ups / Heavy Lat Pulldowns', sets('70x10', '90x10', '110x10', '110x10'), 'Heavy Lat Pulldowns'),
      entry('d2-row', 'Chest-Supported / Seated Cable Row', sets('100x12', '110x12', '110x12'), 'Seated Cable Row'),
      entry('d2-face', 'Face Pulls / Rear Delt Flyes', sets('80x15', '80x15', '80x15'), 'Rear Delt Flyes', 'I really struggled on the last set'),
      entry('d2-curl', 'Incline Dumbbell / Hammer Curls', sets('22.5x12', '22.5x12', '22.5x12'), 'Hammer Curls'),
      { id: 'd2-cooldown', name: 'Cool-Down · about 5 min', note: '', sets: [{ weight: '', reps: '', done: true }] },
    ],
  },
  {
    id: 'd1-1796784974994', completedAt: '2026-12-09T02:56:14.994Z', dayId: 'd1', dayName: 'Upper Push',
    exercises: [
      entry('d1-pike', 'Pike Push-Ups / Wall Handstand Holds', sets('10', '10', '10', '10'), 'Pike Push-Ups'),
      entry('d1-dips', 'Dips', sets('12', '12', '8', '8')),
      entry('d1-incline', 'Incline Dumbbell Press', sets('15x10', '15x10', '30x10', '30x10')),
      entry('d1-lateral', 'Seated Dumbbell Lateral Raises', sets('15x15', '15x15', '15x15', '15x15')),
      entry('d1-triceps', 'Cable Rope Pushdowns', sets('15x12', '30x12', '30x12')),
    ],
  },
]

/**
 * Adds whichever of the first workouts is missing, one time only, so a session deleted afterwards
 * does not come back. Saved sessions and targets win over the ones here.
 */
export function withSeed(state: AppState): AppState {
  if (state.seeded) return state
  const day = (iso: string) => new Date(iso).toDateString()
  const missing = SEED_HISTORY.filter(
    (seed) => !state.history.some((h) => h.dayId === seed.dayId && day(h.completedAt) === day(seed.completedAt)),
  )
  const targets = Object.fromEntries(
    missing.flatMap((h) => h.exercises).map((e) => [e.id!, e.sets.map((s) => ({ ...s, done: false }))]),
  )
  const history = [...state.history, ...missing].sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt))
  return { ...state, history, baseline: { ...targets, ...state.baseline }, seeded: true }
}
