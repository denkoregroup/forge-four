import { describe, expect, it } from 'vitest'
import { applySuggestion, repRange, suggest } from './progression'
import { PROGRAM, PROGRAM_PROFILE } from './program'
import type { Exercise, Profile, SessionHistory } from './types'

const DAY = 86_400_000
const now = new Date(2026, 11, 9, 12)
const row: Exercise = { id: 'x', name: 'Row', sets: 3, target: '3 × 8–10', weighted: true }

/** a past session of `row`: the same weight for each rep count given */
const session = (weight: number, reps: number[], daysAgo: number, choice?: string, id = 'x'): SessionHistory => ({
  id: `s${daysAgo}${choice ?? ''}`, completedAt: new Date(now.getTime() - daysAgo * DAY).toISOString(), dayId: 'd', dayName: 'Day',
  exercises: [{ id, name: 'Row', choice, note: '', sets: reps.map((r) => ({ weight: String(weight), reps: String(r), done: true })) }],
})
const adv: Profile = { goal: 'muscle', level: 'advanced' }
const level = (l: Profile['level']): Profile => ({ level: l, goal: 'muscle' })

/** a past session with [weight, reps] for each set, for warm-ups and heavier sets */
const mixed = (pairs: [number, number][], daysAgo: number): SessionHistory => ({
  ...session(0, [], daysAgo), exercises: [{ id: 'x', name: 'Row', note: '', sets: pairs.map(([w, r]) => ({ weight: String(w), reps: String(r), done: true })) }],
})

describe('rep range', () => {
  it('uses the program range, a single number as a range of one, and the goal when there is none', () => {
    expect(repRange(row, adv)).toEqual([8, 10])
    expect(repRange({ ...row, target: '3 × 10 per leg' }, adv)).toEqual([10, 10])
    expect(repRange({ ...row, target: '2–3 × 12–15' }, adv)).toEqual([12, 15])
    expect(repRange({ ...row, target: 'heavy' }, { goal: 'muscle', level: 'advanced' })).toEqual([6, 12])
    expect(repRange({ ...row, target: 'heavy' }, { goal: 'strength', level: 'advanced' })).toEqual([1, 6])
  })
})

describe('next weight', () => {
  it('raises only after every set reaches the top of the range', () => {
    expect(suggest(row, [session(100, [10, 10, 10], 3)], level('intermediate'), now)?.weight).toBe(102.5)
    expect(suggest(row, [session(100, [10, 10, 9], 3)], level('intermediate'), now)).toMatchObject({ weight: 100 })
    expect(suggest(row, [session(100, [10, 10], 3)], level('intermediate'), now)).toMatchObject({ weight: 100 })
  })
  it('steps faster for beginners and slower for advanced, rounded to plate sizes and never above 5%', () => {
    const at = (l: Profile['level']) => suggest(row, [session(300, [10, 10, 10], 3)], level(l), now)!.weight
    expect([at('beginner'), at('intermediate'), at('advanced')]).toEqual([315, 310, 305])
    for (const l of ['beginner', 'intermediate', 'advanced'] as const) {
      expect(at(l) % 2.5).toBe(0)
      expect(at(l)).toBeLessThanOrEqual(300 * 1.05)
    }
  })
  it('always moves at least one plate step, even on light loads', () => {
    expect(suggest(row, [session(20, [10, 10, 10], 3)], level('advanced'), now)?.weight).toBe(22.5)
  })
  it('ignores lighter warm-up sets when deciding', () => {
    // 15, 15 are warm-ups; both 30 lb work sets hit the top, and 4 sets were done in all
    expect(suggest(row, [mixed([[15, 10], [15, 10], [30, 10], [30, 10]], 3)], level('advanced'), now)?.weight).toBe(32.5)
    // a short warm-up set is not a miss
    expect(suggest(row, [mixed([[15, 5], [30, 10], [30, 10], [30, 10]], 3)], level('advanced'), now)?.weight).toBe(32.5)
    // a work set under the range still holds
    expect(suggest(row, [mixed([[15, 10], [30, 10], [30, 6]], 3)], level('advanced'), now)).toMatchObject({ weight: 30 })
  })
  it('holds after one miss of the bottom of the range, and lowers after two in a row', () => {
    expect(suggest(row, [session(100, [8, 8, 6], 3)], level('intermediate'), now)).toMatchObject({ weight: 100 })
    const two = suggest(row, [session(100, [8, 8, 6], 3), session(100, [7, 6, 6], 10)], level('intermediate'), now)
    expect(two?.weight).toBe(97.5)
    expect(two?.reason).toMatch(/ease back/)
    // a miss followed by a good session does not lower
    expect(suggest(row, [session(100, [9, 9, 9], 3), session(100, [6, 6, 6], 10)], level('intermediate'), now)?.weight).toBe(100)
  })
  it('holds with a reason when the sets are within the range', () => {
    expect(suggest(row, [session(100, [9, 8, 8], 3)], level('advanced'), now)).toEqual({ weight: 100, reason: 'Same weight · aim for 10 reps on every set' })
  })
})

describe('after time off', () => {
  const lvl = level('intermediate')
  const after = (days: number) => suggest(row, [session(100, [10, 10, 10], days)], lvl, now)
  it('changes nothing under 2 weeks', () => {
    expect(after(13)?.weight).toBe(102.5)
  })
  it('2 to 4 weeks: same weight, one fewer set', () => {
    expect(after(14)).toMatchObject({ weight: 100, sets: 2 })
    expect(after(27)).toMatchObject({ weight: 100, sets: 2 })
  })
  it('4 to 8 weeks: about 10% lighter', () => {
    expect(after(28)?.weight).toBe(90)
    expect(after(55)?.weight).toBe(90)
  })
  it('8 weeks or more: about 20% lighter', () => {
    expect(after(56)?.weight).toBe(80)
    expect(after(120)?.weight).toBe(80)
  })
  it('ramps back toward the old weight in the two weeks after a long break', () => {
    const back = [session(80, [10, 10, 10], 5), session(100, [10, 10, 10], 70)]
    expect(suggest(row, back, lvl, now)).toMatchObject({ weight: 90, reason: 'Building back up after time off' })
    // after a second session back, normal rules apply from the new weight
    const later = [session(85, [10, 10, 10], 3), session(80, [10, 10, 10], 10), session(100, [10, 10, 10], 80)]
    expect(suggest(row, later, lvl, now)?.weight).toBe(87.5)
  })
})

describe('which exercises and options', () => {
  it('skips bodyweight, unweighted and exercises with no past numbers', () => {
    expect(suggest({ ...row, bodyweight: true }, [session(100, [10, 10, 10], 3)], level('advanced'), now)).toBeNull()
    expect(suggest({ ...row, weighted: false }, [session(100, [10, 10, 10], 3)], level('advanced'), now)).toBeNull()
    expect(suggest(row, [], level('advanced'), now)).toBeNull()
  })
  it('follows the option picked on either/or exercises', () => {
    const pull: Exercise = { ...row, options: ['Weighted Pull-Ups', 'Heavy Lat Pulldowns'] }
    const history = [session(25, [10, 10, 10], 3, 'Weighted Pull-Ups'), session(120, [8, 8, 8], 6, 'Heavy Lat Pulldowns')]
    expect(suggest(pull, history, level('intermediate'), now)).toBeNull()
    expect(suggest(pull, history, level('intermediate'), now, 'Heavy Lat Pulldowns')?.weight).toBe(120)
    expect(suggest(pull, history, level('intermediate'), now, 'Weighted Pull-Ups')?.weight).toBe(27.5)
  })
  it('finds older entries that only have a name', () => {
    const old = session(100, [10, 10, 10], 3)
    old.exercises[0] = { ...old.exercises[0], id: undefined }
    expect(suggest(row, [old], level('intermediate'), now)?.weight).toBe(102.5)
  })
})

describe('applying a suggestion', () => {
  const sets = [{ weight: '', reps: '', done: false }, { weight: '', reps: '', done: false }]
  it('fills empty weights only and never touches reps', () => {
    const out = applySuggestion({ note: 'n', sets }, { weight: 102.5, reason: '' })
    expect(out.sets.map((s) => s.weight)).toEqual(['102.5', '102.5'])
    expect(out.sets.every((s) => s.reps === '' && !s.done)).toBe(true)
  })
  it('keeps a weight the person already typed', () => {
    const out = applySuggestion({ note: '', sets: [{ weight: '95', reps: '', done: false }, sets[1]] }, { weight: 102.5, reason: '' })
    expect(out.sets.map((s) => s.weight)).toEqual(['95', '102.5'])
  })
})

describe('program', () => {
  it('gives the lifted exercises a rep range the progression can read', () => {
    const lifted = PROGRAM.flatMap((d) => d.blocks.flatMap((b) => b.exercises)).filter((e) => e.weighted && !e.bodyweight)
    for (const e of lifted) expect(repRange(e, PROGRAM_PROFILE)[0]).toBeGreaterThan(0)
  })
})
