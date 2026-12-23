import { useEffect, useState } from 'react'
import Confirm from './Confirm'
import { CalendarDays, History as HistoryIcon, TrendingUp, X } from 'lucide-react'
import ExerciseCard from './ExerciseCard'
import History from './History'
import Home from './Home'
import Progress from './Progress'
import Summary from './Summary'
import TimerBar from './TimerBar'
import { summarize } from './summary'
import { toggleBoxing } from './calendar'
import { logExercise, logFor, removeToday, rollOver, saveToday, sessionToday, startedToday } from './logic'
import { PROGRAM, PROGRAM_PROFILE } from './program'
import { suggest } from './progression'
import { loadScreen, saveScreen, type View } from './screen'
import { useStore } from './useStore'
import type { ExerciseLog } from './types'

interface Undo { id: string; before: ExerciseLog | undefined }

export default function App() {
  const { state, update, error } = useStore()
  const [saved] = useState(loadScreen)
  const [dayId, setDayId] = useState(saved.dayId)
  const [view, setView] = useState<View>(saved.view)
  /** the exercise as it was before the change being asked about */
  const [undo, setUndo] = useState<Undo | null>(null)
  const [removing, setRemoving] = useState(false)
  const [finished, setFinished] = useState(false)
  // Questions wait until the person has finished typing.
  const [typing, setTyping] = useState(false)
  const day = PROGRAM.find((d) => d.id === dayId)!

  useEffect(() => saveScreen({ view, dayId }), [view, dayId])

  if (!state) return <p className="p-6">{error || 'Loading…'}</p>

  const sets = day.blocks.flatMap((b) => b.exercises).flatMap((ex) => logFor(state, ex).sets)
  const doneCount = sets.filter((s) => s.done).length

  const now = new Date()
  const today = sessionToday(state, day.id, now)
  const started = startedToday(state, day, now)
  const askStart = view === 'workout' && !typing && started && !today
  const askRemove = view === 'workout' && !typing && removing && !started && !!today

  const change = (id: string, log: ExerciseLog) => {
    const at = new Date()
    const before = state.logs[id]
    if (!started) setUndo({ id, before })
    // Unchecking the last set asks before the workout goes. Keep the first "before" while they retype.
    const lastUnchecked = started && !!today && !log.sets.some((s) => s.done)
    if (lastUnchecked && !removing) setUndo({ id, before })
    if (lastUnchecked) setRemoving(true)
    else if (log.sets.some((s) => s.done)) setRemoving(false)
    update((s) => logExercise(rollOver(s, at), day, id, log, at))
    // Checking the last open set ends the workout.
    const after = day.blocks.flatMap((b) => b.exercises).flatMap((ex) => (ex.id === id ? log : logFor(state, ex)).sets)
    if (doneCount < sets.length && after.every((s) => s.done)) setFinished(true)
  }

  const cancel = () => {
    setRemoving(false)
    update((s) => {
      const logs = { ...s.logs }
      if (undo?.before) logs[undo.id] = undo.before
      else if (undo) delete logs[undo.id]
      // Nothing to go back to after a reload, so uncheck today's sets.
      else for (const ex of day.blocks.flatMap((b) => b.exercises)) {
        const log = logs[ex.id]
        if (log?.doneOn === now.toDateString()) logs[ex.id] = { ...log, sets: log.sets.map((x) => ({ ...x, done: false })) }
      }
      return { ...s, logs }
    })
    setUndo(null)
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
        <Home state={state} onOpen={(id) => { setDayId(id); setUndo(null); setRemoving(false); setFinished(false); setView('workout'); window.scrollTo(0, 0) }}
          onBoxing={(key) => update((s) => toggleBoxing(s, key))} onView={(v) => { setView(v); window.scrollTo(0, 0) }} />
      ) : view === 'history' ? (
        <History state={state} update={update} />
      ) : view === 'progress' ? (
        <Progress state={state} />
      ) : (
        <main className="space-y-3" onFocus={(e) => setTyping(e.target instanceof HTMLInputElement)} onBlur={() => setTyping(false)}
          onClickCapture={(e) => { if (!(e.target instanceof HTMLInputElement)) setTyping(false) }}>
          <h2 className="pt-1 text-lg font-bold">{day.name}</h2>
          {day.blocks.map((block) => (
            <section key={block.title} className="space-y-3">
              <h3 className={`text-xs font-bold uppercase tracking-widest ${block.kind === 'strength' ? 'text-muted' : 'text-ember'}`}>{block.title}</h3>
              {block.exercises.map((ex) => (
                <ExerciseCard key={ex.id} exercise={ex} kind={block.kind} log={logFor(state, ex)} ghost={state.baseline[ex.id] ?? []}
                  suggestion={suggest(ex, state.history.filter((h) => h !== today), PROGRAM_PROFILE, now, logFor(state, ex).choice)}
                  onChange={(log) => change(ex.id, log)} />
              ))}
            </section>
          ))}
          <p className="py-2 text-center text-sm text-muted">{today ? 'Saved as you go.' : 'Your first checked set starts the workout.'}</p>
          {today && <button className="mx-auto block min-h-11 px-3 text-sm text-fg/80 underline" onClick={() => setFinished(true)}>Finish workout</button>}
        </main>
      )}

      {askStart && (
        <Confirm title={`Start today's ${day.name} workout?`} yes="Start" onNo={cancel}
          onYes={() => { setUndo(null); update((s) => saveToday(s, day, new Date())) }} />
      )}
      {askRemove && (
        <Confirm title={`Remove today's ${day.name} workout?`} yes="Remove" onNo={cancel}
          onYes={() => { setRemoving(false); setUndo(null); update((s) => removeToday(s, day.id, new Date())) }} />
      )}
      {view === 'workout' && finished && !typing && !askRemove && today && (
        <Summary dayName={day.name} done={doneCount} total={sets.length} {...summarize(day, today, state.history)}
          onClose={() => setFinished(false)} onDone={() => { setFinished(false); setView('home'); window.scrollTo(0, 0) }} />
      )}
      <TimerBar hideIdle={view === 'home'} />
    </div>
  )
}
