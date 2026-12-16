import { describe, expect, it } from 'vitest'
import { doneThisWeek, nextInWeek, weekStart } from './week'

const session = (dayId: string, at: Date) => ({ id: dayId, completedAt: at.toISOString(), dayId, dayName: dayId, exercises: [] })

describe('week', () => {
  it('starts on Monday, including when today is Sunday', () => {
    expect(weekStart(new Date(2026, 11, 16)).getDate()).toBe(14)
    expect(weekStart(new Date(2026, 11, 20, 23)).getDate()).toBe(14)
    expect(weekStart(new Date(2026, 11, 21)).getDate()).toBe(21)
  })

  it('counts only sessions since Monday and picks the next in order', () => {
    const history = [session('d1', new Date(2026, 11, 8)), session('d2', new Date(2026, 11, 15))]
    const done = doneThisWeek(history, new Date(2026, 11, 16))
    expect([...done]).toEqual(['d2'])
    expect(nextInWeek(done)).toBe('d1')
  })

  it('has nothing next once all three are done', () => {
    expect(nextInWeek(new Set(['d1', 'd2', 'd3']))).toBeUndefined()
  })
})
