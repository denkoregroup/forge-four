import { useEffect, useState } from 'react'
import { CalendarDays, History as HistoryIcon, TrendingUp, X } from 'lucide-react'
import ExerciseCard from './ExerciseCard'
import History from './History'
import Home from './Home'
import Progress from './Progress'
import TimerBar from './TimerBar'
import { toggleBoxing } from './calendar'
import { completeSession, logFor } from './logic'
import { PROGRAM, PROGRAM_PROFILE } from './program'
import { suggest } from './progression'
import { loadScreen, saveScreen, type View } from './screen'
import { useStore } from './useStore'

export default function App() {
  const { state, update, error } = useStore()
  const [saved] = useState(loadScreen)
  const [dayId, setDayId] = useState(saved.dayId)
  const [view, setView] = useState<View>(saved.view)
  const [toast, setToast] = useState('')
  const day = PROGRAM.find((d) => d.id === dayId)!

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(''), 3000)
    return () => clearTimeout(id)
  }, [toast])

  useEffect(() => saveScreen({ view, dayId }), [view, dayId])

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
          <h1 className="font-display whitespace-nowrap text-2xl uppercase">Forge <span className="text-ember">Four</span></h1>
          <div className="flex gap-2">
            {view === 'home' ? null : view === 'workout' ? (
              <>
                <button className="flex min-h-11 items-center gap-1 rounded-xl border border-line px-3 text-sm" aria-label="Calendar" onClick={() => setView('home')}><CalendarDays size={16} /></button>
                <button className="flex min-h-11 items-center gap-1 rounded-xl border border-line px-3 text-sm" onClick={() => setView('progress')}><TrendingUp size={16} />Progress</button>
                <button className="flex min-h-11 items-center gap-1 rounded-xl border border-line px-3 text-sm" onClick={() => setView('history')}><HistoryIcon size={16} />History</button>
              </>
            ) : (
              <button className="flex min-h-11 items-center gap-1 rounded-xl border border-line px-3 text-sm" onClick={() => setView('home')}><X size={16} />Close</button>
            )}
          </div>
        </div>
        {view === 'workout' && (
          <div className="mt-2 flex items-center gap-2 text-xs text-muted">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-card" role="progressbar" aria-valuenow={doneCount} aria-valuemin={0} aria-valuemax={sets.length}>
              <div className="h-full bg-done transition-all" style={{ width: `${(doneCount / sets.length) * 100}%` }} />
            </div>
            <span className="tabular-nums">{doneCount}/{sets.length} sets</span>
          </div>
        )}
      </header>

      {error && <p role="alert" className="my-2 rounded-xl border border-ember p-3 text-ember">{error}</p>}

      {view === 'home' ? (
        <Home state={state} onOpen={(id) => { setDayId(id); setView('workout'); window.scrollTo(0, 0) }}
          onBoxing={(key) => update((s) => toggleBoxing(s, key))} onView={(v) => { setView(v); window.scrollTo(0, 0) }} />
      ) : view === 'history' ? (
        <History state={state} update={update} />
      ) : view === 'progress' ? (
        <Progress state={state} />
      ) : (
        <main className="space-y-3">
          <h2 className="pt-1 text-lg font-bold">{day.name}</h2>
          {day.blocks.map((block) => (
            <section key={block.title} className="space-y-3">
              <h3 className={`text-xs font-bold uppercase tracking-widest ${block.kind === 'strength' ? 'text-muted' : 'text-ember'}`}>{block.title}</h3>
              {block.exercises.map((ex) => (
                <ExerciseCard key={ex.id} exercise={ex} kind={block.kind} log={logFor(state, ex)} ghost={state.baseline[ex.id] ?? []}
                  suggestion={suggest(ex, state.history, PROGRAM_PROFILE, new Date(), logFor(state, ex).choice)}
                  onChange={(log) => update((s) => ({ ...s, logs: { ...s.logs, [ex.id]: log } }))} />
              ))}
            </section>
          ))}
          <button className="min-h-14 w-full rounded-2xl bg-ember text-lg font-black text-bg" onClick={complete}>Complete Session</button>
        </main>
      )}

      {toast && <div role="status" className="fixed inset-x-3 bottom-48 z-20 mx-auto max-w-md rounded-xl border border-ember bg-bg2 p-3 text-center text-ember">{toast}</div>}
      <TimerBar hideIdle={view === 'home'} />
    </div>
  )
}
