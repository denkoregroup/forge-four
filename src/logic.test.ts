import { describe, expect, it } from 'vitest'
import { completeSession, emptyState, parseBackup, startNewWeek, toggleSet } from './logic'
import { PROGRAM, dayForDate } from './program'
import { intervalPlan, position } from './timer'

describe('program', () => {
  it('picks today or the next scheduled day', () => {
    expect(dayForDate(new Date(2026, 11, 8)).id).toBe('d1') // Tue
    expect(dayForDate(new Date(2026, 11, 7)).id).toBe('d1') // Mon
    expect(dayForDate(new Date(2026, 11, 13)).id).toBe('d4') // Sun
  })
})

describe('logging', () => {
  const logged = { ...emptyState(), logs: { 'd1-dips': { note: 'rpe 8', sets: [{ weight: '25', reps: '10', done: true }] } } }

  it('accepts last values when checking an empty set', () => {
    expect(toggleSet({ weight: '', reps: '', done: false }, { weight: '25', reps: '10', done: false }))
      .toEqual({ weight: '25', reps: '10', done: true })
  })
  it('saves a session, and skips an empty one', () => {
    expect(completeSession(logged, PROGRAM[0], new Date()).history).toHaveLength(1)
    const empty = emptyState()
    expect(completeSession(empty, PROGRAM[0], new Date())).toBe(empty)
  })
  it('keeps baselines across weeks, including a skipped week', () => {
    const twice = startNewWeek(startNewWeek(logged))
    expect(twice.baseline['d1-dips'][0]).toEqual({ weight: '25', reps: '10', done: false })
    expect(twice.logs['d1-dips']).toEqual({ note: 'rpe 8', sets: [{ weight: '', reps: '', done: false }] })
  })
  it('round-trips a backup and rejects bad files', () => {
    expect(parseBackup(JSON.stringify(logged))).toEqual(logged)
    expect(() => parseBackup('{"version":1,"logs":{"a":{}},"baseline":{},"history":[]}')).toThrow()
  })
})

describe('timer', () => {
  it('moves through work and rest from elapsed time', () => {
    const plan = intervalPlan(180, 60, 5)
    expect(plan).toHaveLength(9)
    expect(position(plan, 0)?.remaining).toBe(180)
    expect(position(plan, 200)?.segment).toMatchObject({ phase: 'REST', round: 1 })
    expect(position(plan, 5 * 180 + 4 * 60)).toBeNull()
  })
})
