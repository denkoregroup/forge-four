import { useEffect, useRef } from 'react'
import { nudge } from './picks'

const STRIP = Array.from({ length: 60 }, (_, i) => (i + 1) * 5)

interface Props {
  label: string
  value: string
  /** last time's value, the starting point for +/- when empty */
  from: string
  picks: number[]
  step: number
  /** show a sideways-scrolling row of weights instead of quick picks */
  strip?: boolean
  onChange: (v: string) => void
  /** called after a quick pick, Enter or Done, so the picker can close */
  onClose: () => void
}

const btn = 'min-h-11 min-w-0 flex-1 rounded-xl border text-sm font-bold active:scale-95'

export default function Picker({ label, value, from, picks, step, strip, onChange, onClose }: Props) {
  const current = value || from
  const row = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = row.current
    if (!el) return
    const target = Math.round((parseFloat(current) || 45) / 5) * 5
    const item = el.querySelector<HTMLElement>(`[data-w="${target}"]`)
    if (item) el.scrollLeft = item.offsetLeft - el.clientWidth / 2 + item.clientWidth / 2
  }, [])
  return (
    <div className="col-span-full space-y-2 rounded-xl border border-ember/40 bg-bg2 p-2">
      {strip ? (
        <div ref={row} className="flex snap-x gap-2 overflow-x-auto pb-1" aria-label={`${label} weights`}>
          {STRIP.map((w) => (
            <button key={w} data-w={w} onClick={() => { onChange(String(w)); onClose() }}
              className={`${btn} min-w-14 flex-none snap-center ${value === String(w) ? 'border-ember bg-ember text-bg' : 'border-line bg-card'}`}>{w}</button>
          ))}
        </div>
      ) : (
      <div className="flex gap-2">
        {picks.map((p) => (
          <button key={p} onClick={() => { onChange(String(p)); onClose() }}
            className={`${btn} ${value === String(p) ? 'border-ember bg-ember text-bg' : 'border-line bg-card'}`}>{p}</button>
        ))}
      </div>
      )}
      <div className="flex gap-2">
        <button className={`${btn} border-line`} onClick={() => onChange(nudge(current, -step))}>−{step}</button>
        <input aria-label={`Type ${label}`} inputMode="decimal" enterKeyHint="done" value={value} placeholder="Type"
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.currentTarget.blur(); onClose() } }}
          className="min-h-11 w-0 flex-1 rounded-xl border border-line bg-bg text-center text-white" />
        <button className={`${btn} border-line`} onClick={() => onChange(nudge(current, step))}>+{step}</button>
        <button aria-label="Done" className={`${btn} border-ember bg-ember text-bg`}
          onClick={() => { (document.activeElement as HTMLElement | null)?.blur(); onClose() }}>Done</button>
      </div>
    </div>
  )
}
