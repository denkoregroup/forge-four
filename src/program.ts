import type { Exercise, Profile, WorkoutBlock, WorkoutDay } from './types'

/** This program is built for building muscle at an advanced level. */
export const PROGRAM_PROFILE: Profile = { goal: 'muscle', level: 'advanced' }

const ex = (id: string, name: string, sets: number, target: string, weighted = true): Exercise => ({
  id, name, sets, target, weighted,
})

const cooldown = (day: string, target: string): WorkoutBlock => ({
  title: 'Cool-Down', kind: 'strength',
  exercises: [ex(`${day}-cooldown`, 'Cool-Down · about 5 min', 1, target, false)],
})

const warmup = (day: string, target: string): WorkoutBlock => ({
  title: 'Warm-Up', kind: 'strength',
  exercises: [ex(`${day}-warmup`, 'Warm-Up · about 5 min', 1, target, false)],
})

const bw = (...args: Parameters<typeof ex>): Exercise => ({ ...ex(...args), bodyweight: true })

const DAYS: WorkoutDay[] = [
  {
    id: 'd1', weekday: 2, label: 'Tue', name: 'Upper Push',
    blocks: [
      warmup('d1', 'Easy walk or bike 3 min · arm circles, wall slides, scapular push-ups (10 reps each)'),
      { title: 'Skill', kind: 'skill', exercises: [
        bw('d1-pike', 'Pike Push-Ups / Wall Handstand Holds', 4, '4 × 6–10 reps or 20–30s'),
        bw('d1-dips', 'Dips', 4, '4 × 8–12'),
      ] },
      { title: 'Strength', kind: 'strength', exercises: [
        ex('d1-incline', 'Incline Dumbbell Press', 3, '3 × 8–10'),
        ex('d1-lateral', 'Seated Dumbbell Lateral Raises', 4, '4 × 12–15'),
        ex('d1-triceps', 'Cable Rope Pushdowns', 3, '3 × 12'),
      ] },
      cooldown('d1', 'Easy walk or bike 2 min · doorway chest, cross-body shoulder, overhead triceps stretch (30s each side)'),
    ],
  },
  {
    id: 'd2', weekday: 4, label: 'Thu', name: 'Upper Pull & Muscle-Up',
    blocks: [
      warmup('d2', 'Easy walk or bike 3 min · band pull-aparts, scapular pull-ups, cat-cow (10 reps each)'),
      { title: 'Skill', kind: 'skill', exercises: [
        bw('d2-c2b', 'Chest-to-Bar Pull-Ups / Banded Muscle-Up Transitions', 4, '4 × 4–6'),
        bw('d2-hang', 'False-Grip Dead Hangs / Scapular Pulls', 3, '3 × 20–30s'),
      ] },
      { title: 'Strength', kind: 'strength', exercises: [
        ex('d2-pullup', 'Weighted Pull-Ups / Heavy Lat Pulldowns', 3, '3 × 8–10'),
        ex('d2-row', 'Chest-Supported / Seated Cable Row', 3, '3 × 10–12'),
        ex('d2-face', 'Face Pulls / Rear Delt Flyes', 3, '3 × 15'),
        ex('d2-curl', 'Incline Dumbbell / Hammer Curls', 3, '3 × 10–12'),
      ] },
      cooldown('d2', 'Easy walk or bike 2 min · lat, biceps wall, forearm stretch (30s each side)'),
    ],
  },
  {
    id: 'd3', weekday: 6, label: 'Sat', name: 'Lower + Speed',
    blocks: [
      warmup('d3', 'Easy walk or bike 3 min · leg swings, bodyweight squats, walking lunges with a twist (10 reps each)'),
      { title: 'Strength', kind: 'strength', exercises: [
        ex('d3-squat', 'Hack / Smith / Goblet Squat', 4, '4 × 6–8'),
        ex('d3-rdl', 'Romanian Deadlift', 3, '3 × 8–10'),
        ex('d3-lunge', 'Walking Lunges / Bulgarian Split Squats', 3, '3 × 10 per leg'),
        ex('d3-hips', 'Hip Abductor & Adductor Machines', 3, '2–3 × 12–15'),
      ] },
      { title: 'Conditioning', kind: 'conditioning', exercises: [
        ex('d3-speed', 'Speed Intervals', 4, '4 rounds × 3 min @ 85–90% / 2 min easy', false),
      ] },
      cooldown('d3', 'Easy walk 2 min · quad, hamstring, hip flexor, calf stretch (30s each side)'),
    ],
  },
  {
    id: 'd4', weekday: 0, label: 'Sun', name: 'Full Body + Boxing',
    blocks: [
      warmup('d4', 'Easy walk or bike 3 min · arm circles, leg swings, cat-cow, bodyweight squats (10 reps each)'),
      { title: 'Combat Conditioning', kind: 'conditioning', exercises: [
        ex('d4-box', 'Boxing / Heavy Bag / Shadowboxing', 5, '5 rounds × 3 min / 1 min rest', false),
      ] },
      { title: 'Bodyweight & Core Circuit · 3 rounds', kind: 'strength', exercises: [
        bw('d4-pushup', 'Push-Ups', 3, '3 × 12–15'),
        bw('d4-row', 'Pull-Ups / Inverted Rows', 3, '3 × 8–10'),
        bw('d4-back', 'Back Extensions / Glute Bridges', 3, '3 × 15'),
        bw('d4-abs', 'Hanging Knee/Leg Raises or Ab Wheel', 3, '3 × 10–12'),
      ] },
      { title: 'Endurance Finisher', kind: 'conditioning', exercises: [
        ex('d4-zone2', 'Zone 2 Run / Incline Walk', 1, '25–35 min, conversational', false),
      ] },
      cooldown('d4', 'Easy walk 2 min · chest and hip flexor stretch (30s each side), child’s pose 60s'),
    ],
  },
]

/** Either/or exercises: tap which one you did. */
const OPTIONS: Record<string, string[]> = {
  'd1-pike': ['Pike Push-Ups', 'Wall Handstand Holds'],
  'd2-c2b': ['Chest-to-Bar Pull-Ups', 'Banded Muscle-Up Transitions'],
  'd2-hang': ['False-Grip Dead Hangs', 'Scapular Pulls'],
  'd2-pullup': ['Weighted Pull-Ups', 'Heavy Lat Pulldowns'],
  'd2-row': ['Chest-Supported Row', 'Seated Cable Row'],
  'd2-face': ['Face Pulls', 'Rear Delt Flyes'],
  'd2-curl': ['Incline Dumbbell Curls', 'Hammer Curls'],
  'd3-squat': ['Hack Squat', 'Smith Squat', 'Goblet Squat'],
  'd3-lunge': ['Walking Lunges', 'Bulgarian Split Squats'],
  'd4-box': ['Boxing', 'Heavy Bag', 'Shadowboxing'],
  'd4-row': ['Pull-Ups', 'Inverted Rows'],
  'd4-back': ['Back Extensions', 'Glute Bridges'],
  'd4-abs': ['Hanging Knee Raises', 'Hanging Leg Raises', 'Ab Wheel'],
  'd4-zone2': ['Zone 2 Run', 'Incline Walk'],
}

export const PROGRAM: WorkoutDay[] = DAYS.map((d) => ({
  ...d,
  blocks: d.blocks.map((b) => ({
    ...b,
    exercises: b.exercises.map((e) => (OPTIONS[e.id] ? { ...e, options: OPTIONS[e.id] } : e)),
  })),
}))
