import HowTo from './HowTo'
import { useEffect, useState } from 'react'
import { Check, ChevronDown, ChevronUp, Minus, Plus, StickyNote } from 'lucide-react'
import Picker from './Picker'
import { emptySet, isCollapsed, setReps, toggleSet } from './logic'
import { applySuggestion } from './progression'
import type { Suggestion } from './progression'
import { repPicks } from './picks'
import type { BlockKind, Exercise, ExerciseLog, SetLog } from './types'

interface Props {
  exercise: Exercise
  kind: BlockKind
  log: ExerciseLog
  ghost: SetLog[]
  suggestion?: Suggestion | null
  onChange: (log: ExerciseLog) => void
}

const field = 'min-h-11 min-w-0 w-full rounded-xl border border-line bg-bg px-2 text-center text-white placeholder:text-muted/60 focus:border-ember focus:outline-none'
const small = 'flex min-h-11 items-center justify-center gap-1 rounded-xl border border-line px-3 text-sm text-fg/80 disabled:opacity-30'

export default function ExerciseCard({ exercise, kind, log, ghost, suggestion, onChange }: Props) {
  const [showNote, setShowNote] = useState(!!log.note)
  // Bodyweight moves hide the weight column unless there is added load.
  const [addLoad, setAddLoad] = useState(false)
  const hasLoad = [...log.sets, ...ghost].some((s) => s.weight)
  const showWeight = exercise.weighted && (!exercise.bodyweight || addLoad || hasLoad)
  const [open, setOpen] = useState<{ set: number; key: 'weight' | 'reps' } | null>(null)
  const allDone = log.sets.every((s) => s.done)
  // null means automatic: folded once every set is done. Tapping the title overrides that until it changes.
  const [folded, setFolded] = useState<boolean | null>(null)
  useEffect(() => setFolded(null), [allDone])
  // Either/or exercises need the pick first, or their numbers can't be charted or suggested.
  const needsPick = !!exercise.options && !log.choice
  const doneCount = log.sets.filter((s) => s.done).length
  const setAt = (i: number, patch: Partial<SetLog>) =>
    onChange({ ...log, sets: log.sets.map((s, j) => (j === i ? { ...s, ...patch } : s)) })
  const cols = showWeight ? 'grid-cols-[1.5rem_1fr_1fr_2.75rem]' : 'grid-cols-[1.5rem_1fr_2.75rem]'
  const cell = (i: number, key: 'weight' | 'reps', label: string) => {
    const value = log.sets[i][key]
    const active = open?.set === i && open.key === key
    return (
      <button aria-label={`${exercise.name} set ${i + 1} ${label}`} aria-expanded={active}
        onClick={() => setOpen(active ? null : { set: i, key })}
        className={`${field} font-semibold tabular-nums ${active ? 'border-ember' : ''} ${value ? '' : '!text-muted'}`}>
        {value || ghost[i]?.[key] || '—'}
      </button>
    )
  }
  const badge = kind === 'skill' ? 'bg-ember/20 text-ember' : kind === 'conditioning' ? 'bg-ember/20 text-ember' : ''

  if (isCollapsed(folded, allDone && !needsPick, !!open)) {
    return (
      <article>
        <button aria-label={`Expand ${exercise.name}`} onClick={() => setFolded(false)}
          className={`flex min-h-14 w-full items-center gap-3 rounded-2xl border px-3 text-left ${allDone ? 'border-done/40 bg-done/5' : 'border-line bg-card'}`}>
          {allDone ? <Check className="shrink-0 text-done" strokeWidth={3} /> : <ChevronDown className="shrink-0 text-muted" />}
          <span className="flex-1 font-semibold">{log.choice ?? exercise.name}</span>
          <span className="text-sm text-muted">{doneCount}/{log.sets.length}</span>
        </button>
      </article>
    )
  }

  return (
    <article className="rounded-2xl border border-line bg-card p-3">
      <button aria-label={`Collapse ${exercise.name}`} onClick={() => { setOpen(null); setFolded(true) }}
        className="flex min-h-11 w-full items-center gap-2 text-left">
        <h3 className="flex-1 font-bold leading-snug">{exercise.name}</h3>
        <ChevronUp className="shrink-0 text-muted" />
      </button>
      <p className="mb-2 text-sm text-muted">
        {badge && <span className={`mr-2 rounded px-1.5 py-0.5 text-[11px] font-bold uppercase ${badge}`}>{kind}</span>}
        {exercise.target}
      </p>
      {suggestion && !log.sets.some((s) => s.weight) && (
        <button aria-label={`Use suggested weight for ${exercise.name}`} onClick={() => onChange(applySuggestion(log, suggestion))}
          className="mb-2 flex min-h-11 w-full flex-wrap items-center gap-x-2 rounded-xl border border-ember/40 bg-ember/10 px-3 py-1 text-left text-sm">
          <span className="font-bold text-white">Try {suggestion.weight} lb{suggestion.sets ? ` × ${suggestion.sets} sets` : ''}</span>
          <span className="text-muted">{suggestion.reason}</span>
        </button>
      )}
      <HowTo exercise={exercise} choice={log.choice} />
      {exercise.options && (
        <div role="group" aria-label={`${exercise.name} option`} className="mb-2 flex flex-wrap gap-2">
          {exercise.options.map((o) => {
            const chosen = log.choice === o
            return (
              <button key={o} aria-pressed={chosen} onClick={() => onChange({ ...log, choice: o })}
                className={`min-h-11 rounded-xl border px-3 text-sm font-semibold active:scale-95 ${chosen ? 'border-ember bg-ember text-bg' : 'border-line bg-bg text-fg/80'}`}>{o}</button>
            )
          })}
        </div>
      )}
      {needsPick && <p className="mb-2 text-sm text-ember">Pick one to log sets.</p>}
      <fieldset disabled={needsPick} className={needsPick ? 'opacity-40' : ''}>
      <div className={`grid ${cols} items-center gap-2`}>
        <span className="text-[11px] text-muted">Set</span>
        {showWeight && <span className="text-center text-[11px] text-muted">{exercise.bodyweight ? 'Added (lbs)' : 'Weight (lbs)'}</span>}
        <span className="text-center text-[11px] text-muted">Reps / Time</span>
        <span />
        {log.sets.map((set, i) => (
          <div key={i} className="contents">
            <span className="text-sm text-muted">{i + 1}</span>
            {showWeight && cell(i, 'weight', 'weight')}
            {cell(i, 'reps', 'reps or time')}
            <button aria-label={`Complete ${exercise.name} set ${i + 1}`} aria-pressed={set.done}
              onClick={() => {
                if (!set.done) navigator.vibrate?.(30)
                setOpen(null)
                setFolded(null)
                setAt(i, toggleSet(set, ghost[i], log.sets[i - 1]))
              }}
              className={`flex size-11 items-center justify-center rounded-xl border transition active:scale-90 ${set.done ? 'border-done bg-done text-bg' : 'border-line text-muted/60'}`}>
              <Check strokeWidth={3} />
            </button>
            {open?.set === i && (open.key === 'reps' || showWeight) && (
              <Picker label={`${exercise.name} set ${i + 1} ${open.key}`} value={set[open.key]} from={ghost[i]?.[open.key] || log.sets[i - 1]?.[open.key] || ''}
                picks={open.key === 'reps' ? repPicks(exercise.target) : []} strip={open.key === 'weight'}
                step={open.key === 'reps' ? 1 : 2.5} onChange={(v) => onChange({ ...log, sets: log.sets.map((s, j) => (j !== i ? s : open.key === 'reps' ? setReps(s, v) : { ...s, weight: v })) })} onClose={() => setOpen(null)} />
            )}
          </div>
        ))}
      </div>
      </fieldset>
      <div className="mt-2 flex gap-2">
        <button className={small} onClick={() => onChange({ ...log, sets: [...log.sets, emptySet()] })}><Plus size={16} />Set</button>
        <button className={small} disabled={log.sets.length <= 1} onClick={() => onChange({ ...log, sets: log.sets.slice(0, -1) })}><Minus size={16} />Set</button>
        <button className={`${small} ml-auto ${log.note ? 'text-ember' : ''}`} onClick={() => setShowNote(!showNote)}><StickyNote size={16} />Note</button>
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
