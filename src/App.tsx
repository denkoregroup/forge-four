import { useEffect, useState } from 'react'
import { History as HistoryIcon, TrendingUp, X } from 'lucide-react'
import ExerciseCard from './ExerciseCard'
import History from './History'
import Progress from './Progress'
import TimerBar from './TimerBar'
import { completeSession, logFor, startNewWeek } from './logic'
import { PROGRAM, PROGRAM_PROFILE, dayForDate } from './program'
import { suggest } from './progression'
import { useStore } from './useStore'

export default function App() {
  const { state, update, error } = useStore()
  const [dayId, setDayId] = useState(() => dayForDate(new Date()).id)
  const [view, setView] = useState<'workout' | 'history' | 'progress'>('workout')
  const [confirmWeek, setConfirmWeek] = useState(false)
  const [toast, setToast] = useState('')
  const day = PROGRAM.find((d) => d.id === dayId)!

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(''), 3000)
    return () => clearTimeout(id)
  }, [toast])

  if (!state) return <p className="p-6">{error || 'Loading…'}</p>

  const sets = day.blocks.flatMap((b) => b.exercises).flatMap((ex) => logFor(state, ex).sets)
  const doneCount = sets.filter((s) => s.done).length

  const complete = () => {
    const next = completeSession(state, day, new Date())
    if (next === state) return setToast('Log at least one set first.')
    const updated = next.history.length === state.history.length
    update(() => next)
    setToast(updated ? 'Session updated.' : 'Session saved to history.')
  }

  return (
    <div className="mx-auto max-w-xl px-3 pb-56">
      <header className="sticky top-0 z-10 -mx-3 bg-bg/95 px-3 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur">
        <div className="mb-2 flex items-center justify-between">
          <h1 className="text-xl font-black tracking-tight">Forge <span className="text-cyan">Four</span></h1>
          <div className="flex gap-2">
            {view === 'workout' ? (
              <>
                <button className="flex min-h-11 items-center gap-1 rounded-xl border border-line px-3 text-sm" onClick={() => setView('progress')}><TrendingUp size={16} />Progress</button>
                <button className="flex min-h-11 items-center gap-1 rounded-xl border border-line px-3 text-sm" onClick={() => setView('history')}><HistoryIcon size={16} />History</button>
              </>
            ) : (
              <button className="flex min-h-11 items-center gap-1 rounded-xl border border-line px-3 text-sm" onClick={() => setView('workout')}><X size={16} />Close</button>
            )}
          </div>
        </div>
        {view === 'workout' && (
          <nav className="grid grid-cols-4 gap-2">
            {PROGRAM.map((d, i) => (
              <button key={d.id} onClick={() => setDayId(d.id)} aria-current={d.id === dayId}
                className={`min-h-12 rounded-xl border text-sm font-bold ${d.id === dayId ? 'border-cyan bg-cyan/10 text-cyan' : 'border-line text-slate-400'}`}>
                Day {i + 1}
                <span className="block text-[11px] font-normal">{d.label}{d.weekday === new Date().getDay() ? ' · today' : ''}</span>
              </button>
            ))}
          </nav>
        )}
        {view === 'workout' && (
          <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-card" role="progressbar" aria-valuenow={doneCount} aria-valuemin={0} aria-valuemax={sets.length}>
              <div className="h-full bg-linear-to-r from-purple via-pink to-cyan transition-all" style={{ width: `${(doneCount / sets.length) * 100}%` }} />
            </div>
            <span className="tabular-nums">{doneCount}/{sets.length} sets</span>
          </div>
        )}
      </header>

      {error && <p role="alert" className="my-2 rounded-xl border border-pink p-3 text-pink">{error}</p>}

      {view === 'history' ? (
        <History state={state} update={update} />
      ) : view === 'progress' ? (
        <Progress state={state} />
      ) : (
        <main className="space-y-3">
          <h2 className="pt-1 text-lg font-bold">{day.name}</h2>
          {day.blocks.map((block) => (
            <section key={block.title} className="space-y-3">
              <h3 className={`text-xs font-bold uppercase tracking-widest ${block.kind === 'strength' ? 'text-slate-400' : block.kind === 'skill' ? 'text-purple' : 'text-pink'}`}>{block.title}</h3>
              {block.exercises.map((ex) => (
                <ExerciseCard key={ex.id} exercise={ex} kind={block.kind} log={logFor(state, ex)} ghost={state.baseline[ex.id] ?? []}
                  suggestion={suggest(ex, state.history, PROGRAM_PROFILE, new Date(), logFor(state, ex).choice)}
                  onChange={(log) => update((s) => ({ ...s, logs: { ...s.logs, [ex.id]: log } }))} />
              ))}
            </section>
          ))}
          <button className="min-h-14 w-full rounded-2xl bg-cyan text-lg font-black text-bg" onClick={complete}>Complete Session</button>
          <button className={`min-h-11 w-full rounded-2xl border ${confirmWeek ? 'border-pink text-pink' : 'border-line text-slate-400'}`}
            onClick={() => {
              if (!confirmWeek) return setConfirmWeek(true)
              update(startNewWeek)
              setConfirmWeek(false)
              setToast('New week started.')
            }}
            onBlur={() => setConfirmWeek(false)}>
            {confirmWeek ? 'Tap again to reset all days' : 'Start New Week'}
          </button>
        </main>
      )}

      {toast && <div role="status" className="fixed inset-x-3 bottom-48 z-20 mx-auto max-w-md rounded-xl border border-cyan bg-bg2 p-3 text-center text-cyan">{toast}</div>}
      <TimerBar />
    </div>
  )
}
