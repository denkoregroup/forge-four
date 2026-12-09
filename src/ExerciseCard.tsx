import { useState } from 'react'
import { Check, Minus, Plus, StickyNote } from 'lucide-react'
import { emptySet, toggleSet } from './logic'
import type { BlockKind, Exercise, ExerciseLog, SetLog } from './types'

interface Props {
  exercise: Exercise
  kind: BlockKind
  log: ExerciseLog
  ghost: SetLog[]
  onChange: (log: ExerciseLog) => void
}

const field = 'min-h-11 min-w-0 w-full rounded-xl border border-line bg-bg px-2 text-center text-white placeholder:text-slate-600 focus:border-cyan focus:outline-none'
const small = 'flex min-h-11 items-center justify-center gap-1 rounded-xl border border-line px-3 text-sm text-slate-300 disabled:opacity-30'

export default function ExerciseCard({ exercise, kind, log, ghost, onChange }: Props) {
  const [showNote, setShowNote] = useState(!!log.note)
  // Bodyweight moves hide the weight column unless there is added load.
  const [addLoad, setAddLoad] = useState(false)
  const hasLoad = [...log.sets, ...ghost].some((s) => s.weight)
  const showWeight = exercise.weighted && (!exercise.bodyweight || addLoad || hasLoad)
  const setAt = (i: number, patch: Partial<SetLog>) =>
    onChange({ ...log, sets: log.sets.map((s, j) => (j === i ? { ...s, ...patch } : s)) })
  const cols = showWeight ? 'grid-cols-[1.5rem_1fr_1fr_2.75rem]' : 'grid-cols-[1.5rem_1fr_2.75rem]'
  const badge = kind === 'skill' ? 'bg-purple/20 text-purple' : kind === 'conditioning' ? 'bg-pink/20 text-pink' : ''

  return (
    <article className="rounded-2xl border border-line bg-card p-3">
      <h3 className="font-bold leading-snug">{exercise.name}</h3>
      <p className="mb-2 text-sm text-slate-400">
        {badge && <span className={`mr-2 rounded px-1.5 py-0.5 text-[11px] font-bold uppercase ${badge}`}>{kind}</span>}
        {exercise.target}
      </p>
      <div className={`grid ${cols} items-center gap-2`}>
        <span className="text-[11px] text-slate-500">Set</span>
        {showWeight && <span className="text-center text-[11px] text-slate-500">{exercise.bodyweight ? 'Added (lbs)' : 'Weight (lbs)'}</span>}
        <span className="text-center text-[11px] text-slate-500">Reps / Time</span>
        <span />
        {log.sets.map((set, i) => (
          <div key={i} className="contents">
            <span className="text-sm text-slate-400">{i + 1}</span>
            {showWeight && (
              <input className={field} inputMode="decimal" aria-label={`${exercise.name} set ${i + 1} weight`}
                value={set.weight} placeholder={ghost[i]?.weight ?? '—'} onChange={(e) => setAt(i, { weight: e.target.value })} />
            )}
            <input className={field} inputMode="decimal" aria-label={`${exercise.name} set ${i + 1} reps or time`}
              value={set.reps} placeholder={ghost[i]?.reps ?? '—'} onChange={(e) => setAt(i, { reps: e.target.value })} />
            <button aria-label={`Complete ${exercise.name} set ${i + 1}`} aria-pressed={set.done}
              onClick={() => setAt(i, toggleSet(set, ghost[i]))}
              className={`flex size-11 items-center justify-center rounded-xl border ${set.done ? 'border-cyan bg-cyan text-bg' : 'border-line text-slate-600'}`}>
              <Check strokeWidth={3} />
            </button>
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        <button className={small} onClick={() => onChange({ ...log, sets: [...log.sets, emptySet()] })}><Plus size={16} />Set</button>
        <button className={small} disabled={log.sets.length <= 1} onClick={() => onChange({ ...log, sets: log.sets.slice(0, -1) })}><Minus size={16} />Set</button>
        <button className={`${small} ml-auto ${log.note ? 'text-cyan' : ''}`} onClick={() => setShowNote(!showNote)}><StickyNote size={16} />Note</button>
      </div>
      {exercise.bodyweight && !showWeight && (
        <button className={`${small} mt-2 w-full`} onClick={() => setAddLoad(true)}><Plus size={16} />Added weight</button>
      )}
      {showNote && (
        <input className={`${field} mt-2 text-left`} aria-label={`${exercise.name} note`} placeholder="Band color, angle, RPE…"
          value={log.note} onChange={(e) => onChange({ ...log, note: e.target.value })} />
      )}
    </article>
  )
}
