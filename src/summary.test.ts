import { describe, expect, it } from 'vitest'
import { PROGRAM } from './program'
import { summarize } from './summary'
import type { SessionHistory } from './types'

const session = (day: number, weight: string): SessionHistory => ({
  id: `s${day}`, completedAt: new Date(2026, 11, day).toISOString(), dayId: 'd1', dayName: 'Upper Push',
  exercises: [{ id: 'd1-incline', name: 'Incline Dumbbell Press', note: '', sets: [{ weight, reps: '10', done: true }] }],
})

describe('finish summary', () => {
  it('lists what went up since last time and what is next', () => {
    const today = session(16, '32.5')
    expect(summarize(PROGRAM[0]!, today, [today, session(8, '30')])).toEqual({
      gains: [{ name: 'Incline Dumbbell Press', from: 30, to: 32.5, unit: 'lb', pr: true }],
      next: 'Upper Pull & Muscle-Up',
    })
  })

  it('claims nothing for a first time or an equal weight', () => {
    const today = session(16, '30')
    expect(summarize(PROGRAM[0]!, today, [today]).gains).toEqual([])
    expect(summarize(PROGRAM[0]!, today, [today, session(8, '30')]).gains).toEqual([])
  })
})
