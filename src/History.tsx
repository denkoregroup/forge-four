import { useState } from 'react'
import { Copy, Download, Upload } from 'lucide-react'
import { parseBackup } from './logic'
import type { AppState } from './types'

const btn = 'flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-card px-3 font-semibold'

export default function History({ state, onImport }: { state: AppState; onImport: (s: AppState) => void }) {
  const [pending, setPending] = useState<AppState | null>(null)
  const [message, setMessage] = useState('')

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
        <button className={`${btn} w-full border-pink text-pink`} onClick={() => { onImport(pending); setPending(null); setMessage('Backup restored.') }}>
          Replace current data with backup ({pending.history.length} sessions)
        </button>
      )}
      {message && <p role="status" className="text-sm text-cyan">{message}</p>}
      {state.history.length === 0 && <p className="py-8 text-center text-slate-500">No completed sessions yet.</p>}
      {state.history.map((s) => (
        <details key={s.id} className="rounded-2xl border border-line bg-card p-3">
          <summary className="min-h-11 cursor-pointer">
            <span className="font-bold">{s.dayName}</span>
            <span className="block text-sm text-slate-400">{new Date(s.completedAt).toLocaleString()}</span>
          </summary>
          {s.exercises.map((e) => (
            <div key={e.name} className="mt-2 text-sm">
              <div className="font-semibold">{e.name}</div>
              <div className="text-slate-400">{e.sets.map((x) => [x.weight && `${x.weight} lb`, x.reps].filter(Boolean).join(' × ') || '✓').join(' · ')}</div>
              {e.note && <div className="text-slate-500">{e.note}</div>}
            </div>
          ))}
        </details>
      ))}
    </section>
  )
}
