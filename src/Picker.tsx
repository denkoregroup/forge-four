import { nudge } from './picks'

interface Props {
  label: string
  value: string
  /** last time's value, the starting point for +/- when empty */
  from: string
  picks: number[]
  step: number
  onChange: (v: string) => void
  /** called after a quick pick, Enter or Done, so the picker can close */
  onClose: () => void
}

const btn = 'min-h-11 min-w-0 flex-1 rounded-xl border text-sm font-bold active:scale-95'

export default function Picker({ label, value, from, picks, step, onChange, onClose }: Props) {
  const current = value || from
  return (
    <div className="col-span-full space-y-2 rounded-xl border border-cyan/40 bg-bg2 p-2">
      <div className="flex gap-2">
        {picks.map((p) => (
          <button key={p} onClick={() => { onChange(String(p)); onClose() }}
            className={`${btn} ${value === String(p) ? 'border-cyan bg-cyan text-bg' : 'border-line bg-card'}`}>{p}</button>
        ))}
      </div>
      <div className="flex gap-2">
        <button className={`${btn} border-line`} onClick={() => onChange(nudge(current, -step))}>−{step}</button>
        <input aria-label={`Type ${label}`} inputMode="decimal" enterKeyHint="done" value={value} placeholder="Type"
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.currentTarget.blur(); onClose() } }}
          className="min-h-11 w-0 flex-1 rounded-xl border border-line bg-bg text-center text-white" />
        <button className={`${btn} border-line`} onClick={() => onChange(nudge(current, step))}>+{step}</button>
        <button aria-label="Done" className={`${btn} border-cyan bg-cyan text-bg`}
          onClick={() => { (document.activeElement as HTMLElement | null)?.blur(); onClose() }}>Done</button>
      </div>
    </div>
  )
}
