import { describe, expect, it } from 'vitest'
import { exerciseSeries, isTracked } from './exerciseProgress'
import type { Exercise, Profile, SessionHistory } from './types'

const DAY = 86_400_000
const base = new Date(2026, 10, 1, 12).getTime()
const adv: Profile = { goal: 'muscle', level: 'advanced' }
const row: Exercise = { id: 'x', name: 'Row', sets: 3, target: '3 × 8–10', weighted: true }

/** a session `n` days after the start, with [weight, reps] per set */
const session = (n: number, sets: [number, number][], opts: { id?: string; choice?: string; name?: string } = {}): SessionHistory => ({
  id: `s${n}`, completedAt: new Date(base + n * DAY).toISOString(), dayId: 'd', dayName: 'Day',
  exercises: [{ id: 'id' in opts ? opts.id : 'x', name: opts.name ?? 'Row', choice: opts.choice, note: '', sets: sets.map(([w, r]) => ({ weight: String(w), reps: String(r), done: true })) }],
})

describe('lifted exercises', () => {
  it('charts the top weight and total volume, oldest first', () => {
    const [s] = exerciseSeries(row, [session(7, [[110, 8], [110, 8]]), session(0, [[100, 10], [100, 9]])], adv)
    expect(s.unit).toBe('lb')
    expect(s.points.map((p) => p.best)).toEqual([100, 110])
    expect(s.points.map((p) => p.total)).toEqual([1900, 1760])
  })
  it('marks a record only for a heavier weight lifted for the bottom of the range or more', () => {
    const history = [session(0, [[100, 8]]), session(3, [[100, 10]]), session(7, [[120, 5]]), session(10, [[105, 8]])]
    const [s] = exerciseSeries(row, history, adv)
    expect(s.points.map((p) => p.pr)).toEqual([true, false, false, true])
    expect(s.points[2].best).toBe(120)
  })
  it('skips sets without numbers and sessions with none', () => {
    const history = [session(0, [[0, 10]]), session(3, [[100, 8]])]
    expect(exerciseSeries(row, history, adv)[0].points).toHaveLength(1)
    expect(exerciseSeries(row, [], adv)[0].points).toEqual([])
  })
  it('finds old entries saved before exercise ids existed by name', () => {
    const [s] = exerciseSeries(row, [session(0, [[100, 8]], { id: undefined })], adv)
    expect(s.points).toHaveLength(1)
  })
  it('ignores other exercises', () => {
    const [s] = exerciseSeries(row, [session(0, [[100, 8]], { id: 'other', name: 'Curl' })], adv)
    expect(s.points).toEqual([])
  })
})

describe('either/or exercises', () => {
  const pick: Exercise = { ...row, options: ['Pull-Ups', 'Lat Pulldowns'] }
  it('gives each option its own series', () => {
    const history = [session(0, [[150, 8]], { choice: 'Lat Pulldowns' }), session(3, [[25, 8]], { choice: 'Pull-Ups' }), session(7, [[160, 8]], { choice: 'Lat Pulldowns' })]
    const series = exerciseSeries(pick, history, adv)
    expect(series.map((s) => s.label)).toEqual(['Pull-Ups', 'Lat Pulldowns'])
    expect(series[0].points.map((p) => p.best)).toEqual([25])
    expect(series[1].points.map((p) => p.best)).toEqual([150, 160])
    expect(series[1].points.map((p) => p.pr)).toEqual([true, true])
  })
})

describe('bodyweight and timed exercises', () => {
  const dips: Exercise = { id: 'd', name: 'Dips', sets: 4, target: '4 × 8–12', weighted: true, bodyweight: true }
  const hang: Exercise = { id: 'h', name: 'Hangs', sets: 3, target: '3 × 20–30s', weighted: true, bodyweight: true }
  const reps = (id: string, counts: number[], n: number): SessionHistory => ({
    ...session(n, []), exercises: [{ id, name: id, note: '', sets: counts.map((r) => ({ weight: '', reps: String(r), done: true })) }],
  })
  it('charts best reps and total reps, with a record for more reps', () => {
    const [s] = exerciseSeries(dips, [reps('d', [8, 8, 7], 0), reps('d', [10, 9, 8], 3), reps('d', [9, 9, 9], 7)], adv)
    expect(s.unit).toBe('reps')
    expect(s.points.map((p) => p.best)).toEqual([8, 10, 9])
    expect(s.points.map((p) => p.total)).toEqual([23, 27, 27])
    expect(s.points.map((p) => p.pr)).toEqual([true, true, false])
  })
  it('uses seconds for holds written in seconds', () => {
    expect(exerciseSeries(hang, [reps('h', [25, 30], 0)], adv)[0]).toMatchObject({ unit: 'sec', points: [{ best: 30, total: 55 }] })
  })
  it('charts only lifts and bodyweight moves', () => {
    expect(isTracked(row)).toBe(true)
    expect(isTracked(dips)).toBe(true)
    expect(isTracked({ ...row, weighted: false })).toBe(false)
    expect(exerciseSeries({ ...row, weighted: false }, [session(0, [[100, 8]])], adv)).toEqual([])
  })
})
