import { useEffect, useRef } from 'react'
import { unitLabel } from './ProgressChart'
import type { Gain } from './summary'

interface Props {
  dayName: string
  done: number
  total: number
  gains: Gain[]
  next: string
  onDone: () => void
  onClose: () => void
}

/** The end of a workout. Everything is already saved, so there is nothing to confirm. */
export default function Summary({ dayName, done, total, gains, next, onDone, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => ref.current?.showModal(), [])
  return (
    <dialog ref={ref} aria-label="Workout summary" onCancel={(e) => { e.preventDefault(); onClose() }}
      className="m-auto max-h-[85dvh] w-[min(22rem,calc(100%-2rem))] overflow-y-auto rounded-2xl border border-line bg-card p-4 text-fg backdrop:bg-black/70">
      <p className="font-display text-2xl uppercase">{dayName} {done === total ? 'complete' : 'finished'}</p>
      <p className="text-done">{done} of {total} sets</p>
      {gains.length > 0 && (
        <ul className="mt-3 space-y-2">
          {gains.map((g) => (
            <li key={g.name}>
              <p className="font-semibold">{g.name}</p>
              <p className="text-sm text-muted">{g.from} → {g.to} {unitLabel(g.unit)}{g.pr && <span className="ml-2 font-bold text-gold">PR</span>}</p>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-sm text-muted">{next} is up next.</p>
      <button className="mt-4 min-h-12 w-full rounded-xl bg-ember font-semibold text-bg" onClick={onDone}>Done</button>
    </dialog>
  )
}
