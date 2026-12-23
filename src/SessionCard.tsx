import { useState } from 'react'
import Confirm from './Confirm'
import { loggedSets } from './logic'
import type { SessionHistory, SetLog } from './types'

interface Props {
  session: SessionHistory
  onSave: (s: SessionHistory) => void
  onDelete: () => void
}

const btn = 'min-h-11 flex-1 rounded-xl border border-line px-3 text-sm font-semibold'
const field = 'min-h-11 min-w-0 w-full rounded-xl border border-line bg-bg px-2 text-center text-white'

export default function SessionCard({ session, onSave, onDelete }: Props) {
  const [draft, setDraft] = useState<SessionHistory | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const patch = (i: number, change: Partial<SessionHistory['exercises'][number]>) =>
    setDraft((d) => d && { ...d, exercises: d.exercises.map((e, j) => (j === i ? { ...e, ...change } : e)) })
  const patchSet = (i: number, k: number, change: Partial<SetLog>) =>
    draft && patch(i, { sets: draft.exercises[i].sets.map((s, j) => (j === k ? { ...s, ...change } : s)) })

  return (
    <details className="rounded-2xl border border-line bg-card p-3">
      <summary className="min-h-11 cursor-pointer">
        <span className="font-bold">{session.dayName}</span>
        <span className="block text-sm text-muted">{new Date(session.completedAt).toLocaleString()}</span>
      </summary>
      {(draft ?? session).exercises.map((e, i) => (
        <div key={e.name} className="mt-2 text-sm">
          <div className="font-semibold">{e.choice ?? e.name}</div>
          {draft ? (
            <div className="space-y-2 pt-1">
              {e.sets.map((s, k) => (
                <div key={k} className="grid grid-cols-2 gap-2">
                  <input className={field} inputMode="decimal" aria-label={`Edit ${e.name} set ${k + 1} weight`} placeholder="lbs"
                    value={s.weight} onChange={(ev) => patchSet(i, k, { weight: ev.target.value })} />
                  <input className={field} inputMode="decimal" aria-label={`Edit ${e.name} set ${k + 1} reps or time`} placeholder="reps / time"
                    value={s.reps} onChange={(ev) => patchSet(i, k, { reps: ev.target.value })} />
                </div>
              ))}
              <input className={field} aria-label={`Edit ${e.name} note`} placeholder="Note" value={e.note} onChange={(ev) => patch(i, { note: ev.target.value })} />
            </div>
          ) : (
            <>
              <div className="text-muted">{loggedSets(e.sets).map((x) => [x.weight && `${x.weight} lb`, x.reps].filter(Boolean).join(' × ') || '✓').join(' · ')}</div>
              {e.note && <div className="text-muted">{e.note}</div>}
            </>
          )}
        </div>
      ))}
      <div className="mt-3 flex gap-2">
        {draft ? (
          <>
            <button className={`${btn} bg-ember text-bg`} onClick={() => { onSave(draft); setDraft(null) }}>Save</button>
            <button className={btn} onClick={() => setDraft(null)}>Cancel</button>
          </>
        ) : (
          <>
            <button className={btn} onClick={() => setDraft(session)}>Edit</button>
            <button className={btn} onClick={() => setConfirmDelete(true)}>Delete</button>
          </>
        )}
      </div>
      {confirmDelete && (
        <Confirm title={`Delete this ${session.dayName} workout? This can't be undone.`} yes="Delete"
          onYes={onDelete} onNo={() => setConfirmDelete(false)} />
      )}
    </details>
  )
}
