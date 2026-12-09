import { describe, expect, it } from 'vitest'
import { completeSession, deleteSession, editSession, emptyState, parseBackup, rollOver, setProfile, setReps, startNewWeek, toggleSet } from './logic'
import { nudge, repPicks, weightPicks } from './picks'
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

describe('training profile', () => {
  const set = { weight: '25', reps: '10', done: true }
  const withLog = { ...emptyState(), logs: { 'd1-dips': { note: '', sets: [set] } } }

  it('saves goal and level separately, and tapping the chosen one clears it', () => {
    const a = setProfile(emptyState(), { goal: 'muscle' })
    expect(a.profile).toEqual({ goal: 'muscle' })
    const b = setProfile(a, { level: 'advanced' })
    expect(b.profile).toEqual({ goal: 'muscle', level: 'advanced' })
    expect(setProfile(b, { goal: 'muscle' }).profile).toEqual({ level: 'advanced' })
  })
  it('imports a backup made before profiles existed, with no profile set', () => {
    const old = JSON.stringify(withLog)
    expect(JSON.parse(old).profile).toBeUndefined()
    expect(parseBackup(old).profile).toBeUndefined()
  })
  it('keeps the profile through a backup, a new week, a rollover and a completed session', () => {
    const state = setProfile(setProfile(withLog, { goal: 'muscle' }), { level: 'advanced' })
    const want = { goal: 'muscle', level: 'advanced' }
    expect(parseBackup(JSON.stringify(state)).profile).toEqual(want)
    expect(startNewWeek(state).profile).toEqual(want)
    expect(rollOver(state, new Date(2030, 0, 1)).profile).toEqual(want)
    expect(completeSession(state, PROGRAM[0], new Date()).profile).toEqual(want)
  })
  it('rejects a backup with an unknown goal or level', () => {
    const bad = (profile: unknown) => JSON.stringify({ ...emptyState(), profile })
    expect(() => parseBackup(bad({ goal: 'bulk' }))).toThrow()
    expect(() => parseBackup(bad({ level: 'pro' }))).toThrow()
    expect(() => parseBackup(bad('muscle'))).toThrow()
  })
})
