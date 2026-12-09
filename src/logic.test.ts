import { describe, expect, it } from 'vitest'
import { GOALS, LEVELS } from './types'
import { completeSession, deleteSession, editSession, emptyState, isCollapsed, parseBackup, rollOver, setReps, startNewWeek, toggleSet } from './logic'
import { nudge, repPicks, weightPicks } from './picks'
import { PROGRAM, PROGRAM_PROFILE, dayForDate } from './program'
import { intervalPlan, position } from './timer'

describe('program', () => {
  it('picks today or the next scheduled day', () => {
    expect(dayForDate(new Date(2026, 11, 8)).id).toBe('d1') // Tue
    expect(dayForDate(new Date(2026, 11, 7)).id).toBe('d1') // Mon
    expect(dayForDate(new Date(2026, 11, 13)).id).toBe('d4') // Sun
  })
  it('says what the program is built for', () => {
    expect(GOALS).toContain(PROGRAM_PROFILE.goal)
    expect(LEVELS).toContain(PROGRAM_PROFILE.level)
  })
})

describe('logging', () => {
  const logged = { ...emptyState(), logs: { 'd1-dips': { note: 'rpe 8', sets: [{ weight: '25', reps: '10', done: true }] } } }

  it('accepts last values when checking an empty set', () => {
    expect(toggleSet({ weight: '', reps: '', done: false }, { weight: '25', reps: '10', done: false }))
      .toEqual({ weight: '25', reps: '10', done: true })
  })
  it('with no history, checking a set copies the set above it', () => {
    const empty = { weight: '', reps: '', done: false }
    expect(toggleSet(empty, undefined, { weight: '25', reps: '8', done: true })).toEqual({ weight: '25', reps: '8', done: true })
    expect(toggleSet(empty, { weight: '30', reps: '6', done: false }, { weight: '25', reps: '8', done: true }))
      .toEqual({ weight: '30', reps: '6', done: true })
  })
  it('remembers which option was done, in history and backups', () => {
    const state = { ...emptyState(), logs: { 'd4-row': { note: '', choice: 'Inverted Rows', sets: [{ weight: '', reps: '8', done: true }] } } }
    const saved = completeSession(state, PROGRAM[3], new Date())
    expect(saved.history[0].exercises[0].choice).toBe('Inverted Rows')
    expect(parseBackup(JSON.stringify(saved)).history[0].exercises[0].choice).toBe('Inverted Rows')
    expect(() => parseBackup(JSON.stringify({ ...state, logs: { a: { note: '', choice: 3, sets: [] } } }))).toThrow()
  })
  it('gives every either/or exercise at least two options', () => {
    const multi = PROGRAM.flatMap((d) => d.blocks.flatMap((b) => b.exercises)).filter((e) => e.options)
    expect(multi.length).toBeGreaterThan(0)
    expect(multi.every((e) => e.options!.length >= 2)).toBe(true)
  })
  it('folds an exercise by itself once done, unless a picker is open or the person chose', () => {
    expect(isCollapsed(null, true, false)).toBe(true)
    expect(isCollapsed(null, true, true)).toBe(false)
    expect(isCollapsed(null, false, false)).toBe(false)
    expect(isCollapsed(true, false, false)).toBe(true) // folded by hand while unfinished
    expect(isCollapsed(false, true, false)).toBe(false) // reopened after finishing
  })
  it('marks a set done when reps are entered, and not done when cleared', () => {
    const empty = { weight: '25', reps: '', done: false }
    expect(setReps(empty, '8')).toEqual({ weight: '25', reps: '8', done: true })
    expect(setReps({ ...empty, reps: '8', done: true }, '')).toEqual({ weight: '25', reps: '', done: false })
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
  it('rejects a session whose date is not a real date', () => {
    const bad = { ...emptyState(), history: [{ id: 'x', completedAt: 'last tuesday', dayId: 'd1', dayName: 'Day', exercises: [] }] }
    expect(() => parseBackup(JSON.stringify(bad))).toThrow()
  })
})

describe('sessions', () => {
  const tue = new Date(2026, 11, 8, 19)
  const nextTue = new Date(2026, 11, 15, 19)
  const start = { ...emptyState(), logs: { 'd1-dips': { note: '', sets: [{ weight: '', reps: '12', done: true }] } } }
  const done = completeSession(start, PROGRAM[0], tue)

  it('updates instead of duplicating on the same date', () => {
    const again = completeSession(done, PROGRAM[0], new Date(2026, 11, 8, 20))
    expect(again.history).toHaveLength(1)
    expect(again.history[0].id).toBe(done.history[0].id)
  })
  it('keeps entries today and shows them as targets next time', () => {
    expect(rollOver(done, tue)).toBe(done)
    const later = rollOver(done, nextTue)
    expect(later.logs['d1-dips'].sets[0]).toEqual({ weight: '', reps: '', done: false })
    expect(later.baseline['d1-dips'][0].reps).toBe('12')
  })
  it('never clears entries that were not saved', () => {
    expect(rollOver(start, nextTue)).toBe(start)
  })
  it('carries a correction to entries and targets', () => {
    const session = done.history[0]
    const edited = editSession(done, { ...session, exercises: [{ ...session.exercises[0], sets: [{ weight: '', reps: '10', done: true }] }] })
    expect(edited.history[0].exercises[0].sets[0].reps).toBe('10')
    expect(edited.logs['d1-dips'].sets[0].reps).toBe('10')
    expect(edited.baseline['d1-dips'][0].reps).toBe('10')
  })
  it('deletes a session', () => {
    expect(deleteSession(done, done.history[0].id).history).toHaveLength(0)
  })
})

describe('quick picks', () => {
  it('follows the target and last weight', () => {
    expect(repPicks('4 × 8–12')).toEqual([8, 9, 10, 11, 12])
    expect(repPicks('3 × 12')).toEqual([8, 10, 12, 14])
    expect(repPicks('3 × 20–30s')).toEqual([20, 23, 26, 29, 30])
    expect(weightPicks('30')).toEqual([20, 25, 30, 35, 40])
    expect(nudge('', -2.5)).toBe('0')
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
