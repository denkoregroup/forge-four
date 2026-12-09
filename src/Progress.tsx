import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import ProgressChart, { unitLabel } from './ProgressChart'
import { exerciseSeries, isTracked } from './exerciseProgress'
import { PROGRAM, PROGRAM_PROFILE } from './program'
import type { AppState } from './types'

export default function Progress({ state }: { state: AppState }) {
  const [open, setOpen] = useState<string | null>(null)

  return (
    <main className="space-y-4">
      <h2 className="pt-1 text-lg font-bold">Progress</h2>
      <p className="text-xs text-slate-400"><span className="text-pink">●</span> marks a personal record. Tap a dot to see that session.</p>
      {state.history.length === 0 && <p className="py-8 text-center text-slate-500">Complete a session to see progress.</p>}
      {PROGRAM.map((day) => (
        <section key={day.id} className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">{day.name}</h3>
          {day.blocks.flatMap((b) => b.exercises).filter(isTracked).map((ex) => {
            const series = exerciseSeries(ex, state.history, PROGRAM_PROFILE)
            const sessions = Math.max(...series.map((s) => s.points.length))
            const records = series.reduce((n, s) => n + s.points.filter((p) => p.pr).length, 0)
            const isOpen = open === ex.id
            return (
              <div key={ex.id} className="rounded-2xl border border-line bg-card">
                <button className="flex min-h-12 w-full items-center justify-between gap-2 px-3 text-left" aria-expanded={isOpen} aria-label={`${isOpen ? 'Hide' : 'Show'} progress for ${ex.name}`}
                  onClick={() => setOpen(isOpen ? null : ex.id)}>
                  <span className="font-semibold">{ex.name}</span>
                  <span className="flex shrink-0 items-center gap-2 text-xs text-slate-400">
                    {sessions > 0 ? `${sessions} ${sessions === 1 ? 'session' : 'sessions'}${records ? ` · ${records} PR${records === 1 ? '' : 's'}` : ''}` : 'No data yet'}
                    {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </span>
                </button>
                {isOpen && (
                  <div className="space-y-3 px-3 pb-3">
                    {series.map((s) => {
                      const name = s.label ? `${s.label} · ` : ''
                      const lifted = s.unit === 'lb'
                      return s.points.length === 0 ? (
                        <p key={s.label} className="text-sm text-slate-500">{s.label ? `${s.label}: no sessions yet` : 'No sessions with numbers yet.'}</p>
                      ) : (
                        <div key={s.label} className="space-y-2">
                          <ProgressChart title={`${name}${lifted ? 'Top weight' : 'Best set'}`} unit={unitLabel(s.unit)} points={s.points} pick={(p) => p.best} />
                          <ProgressChart title={`${name}${lifted ? 'Total volume' : s.unit === 'sec' ? 'Total time' : 'Total reps'}`} unit={lifted ? 'lb' : unitLabel(s.unit)} points={s.points} pick={(p) => p.total} />
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </section>
      ))}
    </main>
  )
}
