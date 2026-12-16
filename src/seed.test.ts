import { describe, expect, it } from 'vitest'
import { deleteSession, emptyState, parseBackup } from './logic'
import { PROGRAM } from './program'
import { SEED_HISTORY, withSeed } from './seed'

describe('withSeed', () => {
  it('fills empty data with a valid backup', () => {
    const state = withSeed(emptyState())
    expect(state.history).toHaveLength(2)
    expect(state.baseline['d2-row']?.[0]).toEqual({ weight: '100', reps: '12', done: false })
    expect(parseBackup(JSON.stringify(state)).history).toHaveLength(2)
  })

  it('uses exercise ids that are in the program', () => {
    const ids = PROGRAM.flatMap((d) => d.blocks.flatMap((b) => b.exercises.map((e) => e.id)))
    for (const e of SEED_HISTORY.flatMap((h) => h.exercises)) expect(ids).toContain(e.id)
  })

  it('has a pick on every either/or exercise', () => {
    const all = PROGRAM.flatMap((d) => d.blocks.flatMap((b) => b.exercises))
    for (const e of SEED_HISTORY.flatMap((h) => h.exercises)) {
      const options = all.find((x) => x.id === e.id)?.options
      if (options) expect(options).toContain(e.choice)
    }
  })

  it('adds the missing push day beside a saved pull day, keeping what is saved', () => {
    const pull = SEED_HISTORY[0]!
    const own = [{ weight: '120', reps: '10', done: false }]
    const state = withSeed({ ...emptyState(), history: [pull], baseline: { 'd2-row': own } })
    expect(state.history.map((h) => h.dayId)).toEqual(['d2', 'd1'])
    expect(state.baseline['d2-row']).toBe(own)
    expect(state.baseline['d1-incline']?.[0]?.weight).toBe('15')
  })

  it('runs once, so deleted sessions stay deleted', () => {
    const seeded = withSeed(emptyState())
    const deleted = seeded.history.reduce((state, h) => deleteSession(state, h.id), seeded)
    expect(withSeed(deleted)).toBe(deleted)
  })
})
