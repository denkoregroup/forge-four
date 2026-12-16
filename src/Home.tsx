import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, History as HistoryIcon, TrendingUp } from 'lucide-react'
import { dateKey, lastInRotation, monthCells, nextWorkout } from './calendar'
import { PROGRAM } from './program'
import type { AppState, WorkoutDay } from './types'

const summary = (day: WorkoutDay) =>
  `${day.blocks.flatMap((b) => b.exercises).filter((e) => !/-(warmup|cooldown)$/.test(e.id)).length} exercises, plus warm-up and cool-down`
const short = (date: Date) => date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
const outline = 'flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border-2 px-3 font-semibold'

interface Props {
  state: AppState
  onOpen: (dayId: string) => void
  onBoxing: (key: string) => void
  onView: (view: 'history' | 'progress') => void
}

export default function Home({ state, onOpen, onBoxing, onView }: Props) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 10_000)
    return () => clearInterval(id)
  }, [])
  const [choosing, setChoosing] = useState(false)
  /** months away from the current one */
  const [offset, setOffset] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)

  const today = dateKey(now)
  // Today's workout stays on the card until tomorrow.
  const current = lastInRotation(state.history.filter((h) => dateKey(new Date(h.completedAt)) === today))
  const next = PROGRAM.find((d) => d.id === (current?.dayId ?? nextWorkout(state.history)))!
  const last = lastInRotation(state.history)
  const month = new Date(now.getFullYear(), now.getMonth() + offset, 1)
  const boxing = new Set(state.boxing)
  const sessionsOn = (key: string) => state.history.filter((h) => dateKey(new Date(h.completedAt)) === key)
  const pickedDate = monthCells(month.getFullYear(), month.getMonth()).find((d) => d && dateKey(d) === picked)

  return (
    <main className="space-y-3 pt-1">
      <p className="text-right text-sm text-muted tabular-nums">{short(now)} · {now.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</p>

      <section className="space-y-2 rounded-3xl bg-ember p-5 text-bg">
        <p className="font-semibold">{current ? "Today's workout" : 'Next workout'}</p>
        <h2 className="font-display text-5xl leading-none">{next.name}</h2>
        <p>{current ? 'Saved as you go' : last ? `Last: ${last.dayName}, ${short(new Date(last.completedAt))}` : summary(next)}</p>
        <button onClick={() => onOpen(next.id)} className="font-display min-h-14 w-full rounded-2xl bg-bg text-2xl text-fg">{current ? 'Continue workout' : 'Start workout'}</button>
      </section>

      <div className="flex gap-2">
        <button className={`${outline} border-line`} aria-expanded={choosing} onClick={() => setChoosing(!choosing)}>Choose another</button>
        <button className={`${outline} border-gold ${boxing.has(today) ? 'bg-gold text-bg' : 'text-gold'}`} aria-pressed={boxing.has(today)} onClick={() => onBoxing(today)}>
          {boxing.has(today) ? 'Boxing logged' : 'Log boxing'}
        </button>
      </div>
      {choosing && PROGRAM.filter((d) => d.id !== next.id).map((d) => (
        <button key={d.id} onClick={() => onOpen(d.id)} className="block w-full rounded-2xl border border-line bg-card px-4 py-3 text-left">
          <span className="font-display block text-2xl">{d.name}</span>
          <span className="block text-sm text-muted">{summary(d)}</span>
        </button>
      ))}

      <div className="flex items-center gap-1 pt-1">
        <h3 className="font-display flex-1 text-3xl">{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h3>
        <button aria-label="Previous month" className="flex size-11 items-center justify-center" onClick={() => setOffset(offset - 1)}><ChevronLeft /></button>
        <button aria-label="Next month" className="flex size-11 items-center justify-center disabled:opacity-30" disabled={offset >= 0} onClick={() => setOffset(offset + 1)}><ChevronRight /></button>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i} aria-hidden="true" className="text-center text-xs text-muted">{d}</span>)}
        {monthCells(month.getFullYear(), month.getMonth()).map((date, i) => {
          if (!date) return <span key={i} />
          const key = dateKey(date)
          const worked = sessionsOn(key).length > 0
          const boxed = boxing.has(key)
          return (
            <button key={key} disabled={key > today} onClick={() => setPicked(picked === key ? null : key)} aria-pressed={picked === key}
              aria-label={`${short(date)}${worked ? ', workout done' : ''}${boxed ? ', boxing' : ''}${key === today ? ', today' : ''}`}
              className={`flex h-12 flex-col items-center justify-center rounded-xl border-2 text-sm disabled:opacity-40 ${key === today ? 'border-fg' : picked === key ? 'border-muted' : 'border-transparent'} ${worked ? 'bg-ember text-bg' : ''}`}>
              {date.getDate()}
              <span className="flex h-3 items-center gap-1 text-[11px] leading-none">
                {worked && '✓'}
                {boxed && <span className={`size-2 rounded-full ${worked ? 'bg-bg' : 'bg-gold'}`} />}
              </span>
            </button>
          )
        })}
      </div>
      <p className="text-right text-xs text-muted">✓ Workout &nbsp; <span className="text-gold">●</span> Boxing</p>

      {picked && pickedDate && (
        <section className="space-y-2 rounded-2xl border border-line bg-card p-3" aria-live="polite">
          <h4 className="font-bold">{short(pickedDate)}</h4>
          {sessionsOn(picked).map((s) => (
            <p key={s.id} className="text-sm">{s.dayName}<span className="text-muted"> · {s.exercises.length} logged</span></p>
          ))}
          {sessionsOn(picked).length === 0 && <p className="text-sm text-muted">No workout saved.</p>}
          <button className={`${outline} w-full border-gold text-gold`} onClick={() => onBoxing(picked)}>{boxing.has(picked) ? 'Remove boxing' : 'Add boxing'}</button>
        </section>
      )}

      <div className="flex gap-2 pt-2">
        <button className={`${outline} border-line`} onClick={() => onView('progress')}><TrendingUp size={16} />Progress</button>
        <button className={`${outline} border-line`} onClick={() => onView('history')}><HistoryIcon size={16} />History</button>
      </div>
    </main>
  )
}
