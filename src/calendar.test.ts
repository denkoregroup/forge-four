import { describe, expect, it } from 'vitest'
import { dateKey, monthCells, nextWorkout, toggleBoxing } from './calendar'
import { emptyState, parseBackup } from './logic'

const session = (dayId: string, at: string) => ({ id: dayId + at, completedAt: at, dayId, dayName: dayId, exercises: [] })

describe('rotation', () => {
  it('follows the last completed workout, whatever the gap, and wraps', () => {
    expect(nextWorkout([])).toBe('d1')
    expect(nextWorkout([session('d2', '2026-12-11T05:00:00Z'), session('d1', '2026-12-08T05:00:00Z')])).toBe('d3')
    expect(nextWorkout([session('d3', '2026-11-01T05:00:00Z')])).toBe('d1')
  })
  it('is not moved by an extra day', () => {
    expect(nextWorkout([session('d4', '2026-12-13T05:00:00Z'), session('d1', '2026-12-08T05:00:00Z')])).toBe('d2')
  })
})

describe('calendar', () => {
  it('lays out a Monday-first month', () => {
    const cells = monthCells(2026, 11) // December 1 is a Tuesday
    expect(cells[0]).toBeNull()
    expect(cells[1]?.getDate()).toBe(1)
    expect(cells).toHaveLength(32)
    expect(dateKey(cells[1]!)).toBe('2026-12-01')
  })
  it('adds and removes a boxing day, and keeps it through a backup', () => {
    const logged = toggleBoxing(emptyState(), '2026-12-14')
    expect(parseBackup(JSON.stringify(logged)).boxing).toEqual(['2026-12-14'])
    expect(toggleBoxing(logged, '2026-12-14').boxing).toEqual([])
    expect(() => parseBackup(JSON.stringify({ ...logged, boxing: [1] }))).toThrow()
  })
})
