import { GOALS, LEVELS } from './types'
import type { Profile as ProfileData } from './types'

interface Props {
  profile: ProfileData | undefined
  onChange: (patch: ProfileData) => void
}

const label = (v: string) => (v === 'fat-loss' ? 'Fat loss' : v[0].toUpperCase() + v.slice(1))
const chip = 'min-h-11 rounded-xl border px-3 text-sm font-semibold active:scale-95'

export default function Profile({ profile, onChange }: Props) {
  const group = <K extends 'goal' | 'level'>(key: K, title: string, values: readonly NonNullable<ProfileData[K]>[]) => (
    <div role="group" aria-label={title} className="space-y-1">
      <div className="text-xs font-bold uppercase tracking-widest text-slate-400">{title}</div>
      <div className="flex flex-wrap gap-2">
        {values.map((v) => {
          const chosen = profile?.[key] === v
          return (
            <button key={v} aria-pressed={chosen} onClick={() => onChange({ [key]: v } as ProfileData)}
              className={`${chip} ${chosen ? 'border-cyan bg-cyan text-bg' : 'border-line bg-bg text-slate-300'}`}>{label(v)}</button>
          )
        })}
      </div>
    </div>
  )
  return (
    <section aria-label="Training profile" className="space-y-3 rounded-2xl border border-line bg-card p-3">
      {group('goal', 'Goal', GOALS)}
      {group('level', 'Level', LEVELS)}
    </section>
  )
}
