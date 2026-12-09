export interface Segment {
  phase: 'WORK' | 'REST'
  round: number
  seconds: number
}

export const restPlan = (seconds: number): Segment[] => [{ phase: 'REST', round: 1, seconds }]

/** No trailing rest after the last round. */
export const intervalPlan = (work: number, rest: number, rounds: number): Segment[] =>
  Array.from({ length: rounds }, (_, i): Segment[] => [
    { phase: 'WORK', round: i + 1, seconds: work },
    { phase: 'REST', round: i + 1, seconds: rest },
  ]).flat().slice(0, -1).filter((s) => s.seconds > 0)

/** Where a plan stands after `elapsed` seconds. Derived from the clock, so it survives a locked screen. */
export function position(plan: Segment[], elapsed: number) {
  let end = 0
  for (let index = 0; index < plan.length; index++) {
    end += plan[index].seconds
    if (elapsed < end) return { index, segment: plan[index], remaining: Math.ceil(end - elapsed) }
  }
  return null
}

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
