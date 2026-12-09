import type { Goal, Level } from './types'

/** Every number the suggestions use, in one place so they are easy to tune. */
export const PROGRESSION = {
  /** smallest weight jump, in lb; suggestions are rounded to this */
  incrementLb: 2.5,
  /** weight step after a good session, by level */
  stepPercent: { beginner: 5, intermediate: 3, advanced: 2 } satisfies Record<Level, number>,
  /** used until a level is chosen: small and cautious */
  unsetStepPercent: 2.5,
  /** no step is ever larger than this (one plate jump on very light loads is the exception) */
  maxStepPercent: 5,
  /** rep range used when an exercise has no range of its own */
  repRange: { strength: [1, 6], muscle: [6, 12], 'fat-loss': [10, 15], general: [8, 12] } satisfies Record<Goal, [number, number]>,
  defaultGoal: 'general' as Goal,
  /** sessions in a row that fall below the bottom of the range before the weight comes down */
  missesToLower: 2,
  timeOff: {
    /** under this many days off: no change */
    fewerSetsFromDays: 14,
    /** from here: same weight, one fewer set */
    lighterFromDays: 28,
    lighterPercent: 10,
    /** from here: much lighter, then ramp back up */
    muchLighterFromDays: 56,
    muchLighterPercent: 20,
    /** after a long break, the first session back counts as a ramp for this many days */
    rampDays: 14,
  },
}
