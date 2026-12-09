/** One-tap rep or time values taken from an exercise's target text. */
export function repPicks(target: string): number[] {
  const range = target.match(/× (\d+)–(\d+)/) ?? target.match(/(\d+)–(\d+)/)
  if (range) {
    const lo = Number(range[1])
    const hi = Number(range[2])
    const step = Math.max(1, Math.ceil((hi - lo) / 4))
    const picks = []
    for (let n = lo; n < hi; n += step) picks.push(n)
    return [...picks, hi]
  }
  const n = Number(target.match(/× (\d+)/)?.[1] ?? target.match(/\d+/)?.[0] ?? 10)
  return [n - 4, n - 2, n, n + 2].filter((v) => v > 0)
}

/** Weights near the current one, or common starting loads. */
export function weightPicks(from: string): number[] {
  const n = parseFloat(from)
  if (!n) return [10, 15, 20, 30, 45]
  return [n - 10, n - 5, n, n + 5, n + 10].filter((v) => v > 0)
}

export const nudge = (value: string, by: number) => String(Math.max(0, (parseFloat(value) || 0) + by))
