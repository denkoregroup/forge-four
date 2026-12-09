import { useState } from 'react'
import { Copy, Download, Upload } from 'lucide-react'
import { useAccount } from './AuthGate'
import SessionCard from './SessionCard'
import { deleteSession, editSession, parseBackup, rollOver } from './logic'
import type { AppState } from './types'

const btn = 'flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-card px-3 font-semibold'

export default function History({ state, update }: { state: AppState; update: (fn: (s: AppState) => AppState) => void }) {
  const [pending, setPending] = useState<AppState | null>(null)
  const [message, setMessage] = useState('')
  const account = useAccount()

  const exportJson = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `forge-four-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const copyJson = () =>
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(JSON.stringify(state)))
      .then(() => setMessage('Backup copied.'), () => setMessage('Could not copy the backup.'))
  const readFile = async (file: File) => {
    try {
      setPending(parseBackup(await file.text()))
      setMessage('')
    } catch {
      setPending(null)
      setMessage('That file is not a Forge Four backup.')
    }
  }

  return (
    <section className="space-y-3">
      <div className="flex gap-2">
        <button className={btn} onClick={exportJson}><Download size={18} />Export</button>
        <label className={`${btn} cursor-pointer`}>
          <Upload size={18} />Import
          <input type="file" accept="application/json,.json" className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (file) void readFile(file)
            }} />
        </label>
      </div>
      <button className={`${btn} w-full`} onClick={() => void copyJson()}><Copy size={18} />Copy backup</button>
      {pending && (
        <button className={`${btn} w-full border-pink text-pink`} onClick={() => { update(() => rollOver(pending, new Date())); setPending(null); setMessage('Backup restored.') }}>
          Replace current data with backup ({pending.history.length} sessions)
        </button>
      )}
      {message && <p role="status" className="text-sm text-cyan">{message}</p>}
      {account && (
        <div className="flex items-center justify-between gap-2 text-sm text-slate-400">
          <span className="truncate">Signed in as {account.email}</span>
          <button className="min-h-11 shrink-0 rounded-xl border border-line px-3" onClick={account.signOut}>Sign out</button>
        </div>
      )}
      {state.history.length === 0 && <p className="py-8 text-center text-slate-500">No completed sessions yet.</p>}
      {state.history.map((s) => (
        <SessionCard key={s.id} session={s}
          onSave={(edited) => update((st) => editSession(st, edited))}
          onDelete={() => update((st) => deleteSession(st, s.id))} />
      ))}
    </section>
  )
}
