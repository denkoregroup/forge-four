import type { Exercise, WorkoutBlock, WorkoutDay } from './types'

export type Goal = 'strength' | 'muscle' | 'fat-loss' | 'general'
export type Experience = 'beginner' | 'intermediate' | 'advanced'
export type Equipment = 'gym' | 'dumbbells' | 'bodyweight'

export interface Answers {
  goal: Goal
  experience: Experience
  days: 2 | 3 | 4 | 5
  equipment: Equipment
  minutes: 30 | 45 | 60
  /** Only decides whether the doctor note shows; nothing about the condition is kept. */
  healthFlag: boolean
}

export interface Plan {
  summary: string
  notice?: string
  days: WorkoutDay[]
}

type Pattern =
  | 'squat' | 'hinge' | 'hpush' | 'vpush' | 'hpull' | 'vpull' | 'lunge'
  | 'delts' | 'reardelt' | 'triceps' | 'biceps' | 'calves' | 'core'

const LIBRARY: Record<Pattern, Record<Equipment, string>> = {
  squat: { gym: 'Hack or Smith Squat', dumbbells: 'Goblet Squat', bodyweight: 'Bodyweight Squat' },
  hinge: { gym: 'Romanian Deadlift', dumbbells: 'Dumbbell Romanian Deadlift', bodyweight: 'Glute Bridge' },
  hpush: { gym: 'Incline Dumbbell Press', dumbbells: 'Dumbbell Floor Press', bodyweight: 'Push-Ups' },
  vpush: { gym: 'Seated Dumbbell Shoulder Press', dumbbells: 'Dumbbell Shoulder Press', bodyweight: 'Pike Push-Ups' },
  hpull: { gym: 'Seated Cable Row', dumbbells: 'One-Arm Dumbbell Row', bodyweight: 'Inverted Rows' },
  vpull: { gym: 'Lat Pulldown', dumbbells: 'Dumbbell Pullover', bodyweight: 'Scapular Pulls' },
  lunge: { gym: 'Walking Lunges', dumbbells: 'Dumbbell Split Squats', bodyweight: 'Reverse Lunges' },
  delts: { gym: 'Seated Dumbbell Lateral Raises', dumbbells: 'Dumbbell Lateral Raises', bodyweight: 'Pike Push-Ups' },
  reardelt: { gym: 'Face Pulls', dumbbells: 'Rear Delt Flyes', bodyweight: 'Prone Y Raises' },
  triceps: { gym: 'Cable Rope Pushdowns', dumbbells: 'Overhead Dumbbell Extension', bodyweight: 'Bench Dips' },
  biceps: { gym: 'Incline Dumbbell Curls', dumbbells: 'Dumbbell Curls', bodyweight: 'Underhand Inverted Rows' },
  calves: { gym: 'Standing Calf Raises', dumbbells: 'Dumbbell Calf Raises', bodyweight: 'Calf Raises' },
  core: { gym: 'Hanging Knee Raises', dumbbells: 'Plank', bodyweight: 'Dead Bugs' },
}

const COMPOUND = new Set<Pattern>(['squat', 'hinge', 'hpush', 'vpush', 'hpull', 'vpull', 'lunge'])
const TIMED = new Set(['Plank'])
const NO_LOAD = new Set(['Plank', 'Dead Bugs'])

interface Template { name: string; patterns: Pattern[] }

const FULL_A: Template = { name: 'Full Body A', patterns: ['squat', 'hpush', 'hpull', 'hinge', 'core', 'delts'] }
const FULL_B: Template = { name: 'Full Body B', patterns: ['hinge', 'vpush', 'vpull', 'lunge', 'core', 'biceps'] }
const UPPER: Template = { name: 'Upper', patterns: ['hpush', 'hpull', 'vpush', 'vpull', 'delts', 'triceps'] }
const LOWER: Template = { name: 'Lower', patterns: ['squat', 'hinge', 'lunge', 'calves', 'core'] }
const PUSH: Template = { name: 'Push', patterns: ['hpush', 'vpush', 'delts', 'triceps', 'core'] }
const PULL: Template = { name: 'Pull', patterns: ['vpull', 'hpull', 'reardelt', 'biceps', 'core'] }
const LEGS: Template = { name: 'Legs', patterns: ['squat', 'hinge', 'lunge', 'calves', 'core'] }

function split(days: Answers['days'], experience: Experience): Template[] {
  if (days === 2) return [FULL_A, FULL_B]
  if (days === 3) return experience === 'beginner' ? [FULL_A, FULL_B, FULL_A] : [PUSH, PULL, LEGS]
  if (days === 4) return [UPPER, LOWER, UPPER, LOWER]
  return [PUSH, PULL, LEGS, UPPER, LOWER]
}

const WEEKDAYS: Record<Answers['days'], number[]> = {
  2: [2, 6], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 4, 5],
}
const LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const SESSION_SIZE = { 30: 4, 45: 5, 60: 6 } as const

function exercise(dayId: string, pattern: Pattern, a: Answers): Exercise {
  const name = LIBRARY[pattern][a.equipment]
  const compound = COMPOUND.has(pattern)
  let sets = compound ? (a.goal === 'strength' ? 4 : a.experience === 'advanced' ? 4 : 3) : 3
  if (a.experience === 'beginner') sets = Math.min(sets, compound ? 3 : 2)
  let target: string
  if (TIMED.has(name)) target = `${sets} × 30–45s`
  else {
    const [lo, hi] = compound
      ? ({ strength: [5, 8], muscle: [8, 12], 'fat-loss': [10, 15], general: [8, 12] } as const)[a.goal]
      : a.goal === 'strength' ? [8, 12] : [12, 15]
    target = `${sets} × ${lo}–${hi}`
  }
  return {
    id: `${dayId}-${pattern}`, name, sets, target,
    weighted: !NO_LOAD.has(name),
    ...(a.equipment === 'bodyweight' && !NO_LOAD.has(name) ? { bodyweight: true } : {}),
  }
}

const finisher = (dayId: string, target: string): WorkoutBlock => ({
  title: 'Conditioning', kind: 'conditioning',
  exercises: [{ id: `${dayId}-cardio`, name: 'Easy Cardio Finisher', sets: 1, target, weighted: false }],
})

export function buildPlan(a: Answers): Plan {
  const templates = split(a.days, a.experience)
  const days = templates.map((t, i): WorkoutDay => {
    const id = `p${i + 1}`
    const blocks: WorkoutBlock[] = [{
      title: 'Strength', kind: 'strength',
      exercises: t.patterns.slice(0, SESSION_SIZE[a.minutes]).map((p) => exercise(id, p, a)),
    }]
    if (a.goal === 'fat-loss') blocks.push(finisher(id, '10–15 min, conversational pace'))
    if (a.goal === 'general' && i === templates.length - 1) blocks.push(finisher(id, '20 min Zone 2, conversational pace'))
    const weekday = WEEKDAYS[a.days][i]
    return { id, weekday, label: LABELS[weekday], name: t.name, blocks }
  })
  return {
    summary: `${a.days} days a week · ${[...new Set(templates.map((t) => t.name))].join(' / ')}`,
    ...(a.healthFlag ? { notice: 'Check with a doctor before starting, especially with an injury or health condition. This plan is a general starting point, not medical advice.' } : {}),
    days,
  }
}
