import { Check } from 'lucide-react'
import { PROGRAM } from './program'
import { WEEK_PLAN, doneThisWeek, nextInWeek } from './week'
import type { SessionHistory, WorkoutDay } from './types'

const summary = (day: WorkoutDay) => {
  const count = day.blocks.flatMap((b) => b.exercises).filter((e) => !e.id.endsWith('-cooldown')).length
  return `${count} exercises, plus cool-down`
}

export default function Home({ history, onOpen }: { history: SessionHistory[]; onOpen: (dayId: string) => void }) {
  const done = doneThisWeek(history, new Date())
  const next = nextInWeek(done)
  const planned = PROGRAM.filter((d) => WEEK_PLAN.includes(d.id))
  const optional = PROGRAM.filter((d) => !WEEK_PLAN.includes(d.id))
  const finished = planned.filter((d) => done.has(d.id)).length

  const card = (day: WorkoutDay, note?: string) => (
    <button key={day.id} onClick={() => onOpen(day.id)}
      className={`flex w-full items-center gap-3 rounded-2xl border-2 px-5 py-4 text-left ${done.has(day.id) ? 'border-done/50' : 'border-line'}`}>
      <span className="flex-1">
        <span className="font-display block text-3xl">{day.name}</span>
        <span className="block text-sm text-muted">{done.has(day.id) ? 'Done' : (note ?? summary(day))}</span>
      </span>
      {done.has(day.id) && <Check className="shrink-0 text-done" strokeWidth={3} aria-hidden="true" />}
    </button>
  )

  return (
    <main className="space-y-3">
      <div className="flex items-baseline justify-between pt-1">
        <h2 className="text-lg font-bold">This week</h2>
        <span className="text-sm text-muted">{finished} of {planned.length} done</span>
      </div>
      <div className="flex gap-2" aria-hidden="true">
        {planned.map((d) => <div key={d.id} className={`h-3 flex-1 rounded-full ${done.has(d.id) ? 'bg-done' : 'bg-line'}`} />)}
      </div>
      {planned.map((day) => day.id === next ? (
        <section key={day.id} className="space-y-2 rounded-3xl bg-ember p-5 text-bg">
          <p className="font-semibold">Next up</p>
          <h3 className="font-display text-6xl leading-none">{day.name}</h3>
          <p>{summary(day)}</p>
          <button onClick={() => onOpen(day.id)} className="font-display min-h-14 w-full rounded-2xl bg-bg text-2xl text-white">Start workout</button>
        </section>
      ) : card(day))}
      <h3 className="pt-2 text-xs font-bold uppercase tracking-widest text-muted">Optional</h3>
      {optional.map((day) => card(day))}
      <p className="pt-2 text-center text-sm text-muted">New week starts Monday</p>
    </main>
  )
}
