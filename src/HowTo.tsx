import { guidesFor } from './guides'
import type { Exercise } from './types'

export default function HowTo({ exercise, choice }: { exercise: Exercise; choice?: string }) {
  return (
    <details className="mb-2 rounded-xl border border-line px-3">
      <summary aria-label={`How to do ${exercise.name}`} className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-fg/80">How to</summary>
      <ul className="space-y-3 pb-3 text-sm">
        {guidesFor(exercise, choice).map((g) => (
          <li key={g.name}>
            <p className="font-bold">{g.name}</p>
            <p className="text-muted">{g.cues}</p>
            <a href={g.videos} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-ember underline">Search videos</a>
          </li>
        ))}
      </ul>
    </details>
  )
}
