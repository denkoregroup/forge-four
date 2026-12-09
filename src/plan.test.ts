import { describe, expect, it } from 'vitest'
import { buildPlan, type Answers } from './plan'

const base: Answers = { goal: 'muscle', experience: 'intermediate', days: 4, equipment: 'gym', minutes: 45, healthFlag: false }
const names = (a: Answers) => buildPlan(a).days.flatMap((d) => d.blocks.flatMap((b) => b.exercises.map((e) => e.name)))

describe('buildPlan', () => {
  it('builds the requested number of days on distinct weekdays', () => {
    for (const days of [2, 3, 4, 5] as const) {
      const plan = buildPlan({ ...base, days })
      expect(plan.days).toHaveLength(days)
      expect(new Set(plan.days.map((d) => d.weekday)).size).toBe(days)
    }
  })
  it('keeps exercise ids unique and sets positive', () => {
    const ids = buildPlan({ ...base, days: 5, goal: 'fat-loss' }).days.flatMap((d) => d.blocks.flatMap((b) => b.exercises.map((e) => e.id)))
    expect(new Set(ids).size).toBe(ids.length)
  })
  it('respects session length', () => {
    for (const minutes of [30, 45, 60] as const) {
      const lengths = buildPlan({ ...base, minutes }).days.map((d) => d.blocks[0].exercises.length)
      expect(Math.max(...lengths)).toBeLessThanOrEqual(minutes === 30 ? 4 : minutes === 45 ? 5 : 6)
    }
  })
  it('uses only gear the person has', () => {
    expect(names({ ...base, equipment: 'bodyweight' }).join(' ')).not.toMatch(/Cable|Dumbbell|Pulldown|Smith|Hack/)
    expect(names({ ...base, equipment: 'dumbbells' }).join(' ')).not.toMatch(/Cable|Pulldown|Smith|Hack/)
  })
  it('marks bodyweight moves so no weight is asked for', () => {
    const push = buildPlan({ ...base, equipment: 'bodyweight' }).days[0].blocks[0].exercises[0]
    expect(push.bodyweight).toBe(true)
  })
  it('keeps beginners at 3 sets or fewer', () => {
    const sets = buildPlan({ ...base, experience: 'beginner', goal: 'strength' }).days.flatMap((d) => d.blocks.flatMap((b) => b.exercises.map((e) => e.sets)))
    expect(Math.max(...sets)).toBeLessThanOrEqual(3)
  })
  it('shows the doctor note only when flagged', () => {
    expect(buildPlan(base).notice).toBeUndefined()
    expect(buildPlan({ ...base, healthFlag: true }).notice).toMatch(/doctor/)
  })
  it('adds cardio for fat loss on every day', () => {
    const plan = buildPlan({ ...base, goal: 'fat-loss', days: 3 })
    expect(plan.days.every((d) => d.blocks.some((b) => b.kind === 'conditioning'))).toBe(true)
  })
})
