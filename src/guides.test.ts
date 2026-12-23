import { describe, expect, it } from 'vitest'
import { CUES, guidesFor, MOVES } from './guides'
import { PROGRAM } from './program'

const all = PROGRAM.flatMap((d) => d.blocks.flatMap((b) => b.exercises))

describe('how-to guides', () => {
  it('starts every day with a warm-up', () => {
    for (const d of PROGRAM) expect(d.blocks[0]!.exercises[0]!.id).toBe(`${d.id}-warmup`)
  })

  it('has cues for every exercise, option and move', () => {
    for (const ex of all) {
      for (const name of MOVES[ex.id] ?? ex.options ?? [ex.name]) expect(CUES[name], name).toBeTruthy()
    }
  })

  it('narrows to the option picked', () => {
    const row = all.find((e) => e.id === 'd2-row')!
    expect(guidesFor(row)).toHaveLength(2)
    expect(guidesFor(row, 'Seated Cable Row').map((g) => g.name)).toEqual(['Seated Cable Row'])
  })
})
