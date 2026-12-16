import { useEffect, useRef, useState } from 'react'
import { Pause, Play, Square } from 'lucide-react'
import { clock, intervalPlan, position, restPlan, type Segment } from './timer'

interface Running {
  plan: Segment[]
  /** ms timestamp, shifted forward on resume */
  startedAt: number
  pausedAt: number | null
}

const KEY = 'forge-four:timer'
const read = (): Running | null => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? 'null')
  } catch {
    return null
  }
}

let audio: AudioContext | undefined
/** Must run inside a tap so mobile browsers allow sound later. */
const unlockAudio = () => {
  audio ??= new AudioContext()
  void audio.resume()
}
function alertUser(times: number) {
  navigator.vibrate?.(Array(times).fill([200, 100]).flat())
  if (!audio) return
  for (let i = 0; i < times; i++) {
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.frequency.value = 880
    gain.gain.value = 0.3
    osc.connect(gain).connect(audio.destination)
    osc.start(audio.currentTime + i * 0.3)
    osc.stop(audio.currentTime + i * 0.3 + 0.18)
  }
}

const btn = 'min-h-11 rounded-xl border border-line px-3 text-sm font-semibold active:scale-95'

/** `hideIdle` keeps the bar off screens with no sets, unless a timer is already running. */
export default function TimerBar({ hideIdle }: { hideIdle?: boolean }) {
  const [mode, setMode] = useState<'rest' | 'rounds'>('rest')
  const [timer, setTimer] = useState<Running | null>(read)
  const [now, setNow] = useState(Date.now)
  const [custom, setCustom] = useState({ work: '180', rest: '60', rounds: '5' })
  const [flash, setFlash] = useState(false)
  const lastIndex = useRef<number | null>(null)

  const elapsed = timer ? ((timer.pausedAt ?? now) - timer.startedAt) / 1000 : 0
  const pos = timer ? position(timer.plan, elapsed) : null
  const running = !!timer && !timer.pausedAt

  useEffect(() => {
    if (timer) localStorage.setItem(KEY, JSON.stringify(timer))
    else localStorage.removeItem(KEY)
  }, [timer])

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setNow(Date.now()), 200)
    return () => clearInterval(id)
  }, [running])

  // Keep the screen on while counting; the lock drops when the tab is hidden, so re-request.
  useEffect(() => {
    if (!running) return
    let lock: WakeLockSentinel | undefined
    let cancelled = false
    const request = () => {
      if (document.visibilityState !== 'visible') return
      navigator.wakeLock?.request('screen').then(
        (l) => (cancelled ? void l.release() : (lock = l)),
        () => {}, // low-power mode can refuse; the timer still works
      )
    }
    request()
    document.addEventListener('visibilitychange', request)
    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', request)
      void lock?.release()
    }
  }, [running])

  useEffect(() => {
    if (!timer) {
      lastIndex.current = null
      return
    }
    if (!pos) {
      alertUser(3)
      setFlash(true)
      setTimer(null)
    } else {
      if (lastIndex.current !== null && lastIndex.current !== pos.index) alertUser(2)
      lastIndex.current = pos.index
    }
  }, [timer, pos?.index, !pos])

  useEffect(() => {
    if (!flash) return
    const id = setTimeout(() => setFlash(false), 4000)
    return () => clearTimeout(id)
  }, [flash])

  const start = (plan: Segment[]) => {
    if (plan.length === 0) return
    unlockAudio()
    setFlash(false)
    lastIndex.current = null
    const t = Date.now()
    setNow(t)
    setTimer({ plan, startedAt: t, pausedAt: null })
  }
  const togglePause = () => {
    unlockAudio()
    const t = Date.now()
    setNow(t)
    setTimer((r) => r && (r.pausedAt
      ? { ...r, startedAt: r.startedAt + t - r.pausedAt, pausedAt: null }
      : { ...r, pausedAt: t }))
  }

  const isRounds = !!timer && timer.plan.some((s) => s.phase === 'WORK')
  const work = pos?.segment.phase === 'WORK'

  if (hideIdle && !timer && !flash) return null

  return (
    <div className={`fixed inset-x-0 bottom-0 z-10 border-t border-line bg-bg2/95 backdrop-blur pb-[env(safe-area-inset-bottom)] ${flash ? 'animate-pulse bg-ember/30' : ''}`}>
      <div className="mx-auto max-w-xl p-3">
        {pos && timer ? (
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <div className={`text-xs font-bold tracking-widest ${work ? 'text-ember' : 'text-ember'}`}>
                {isRounds ? `${pos.segment.phase} · ROUND ${pos.segment.round}/${timer.plan.at(-1)!.round}` : 'REST'}
                {timer.pausedAt ? ' · PAUSED' : ''}
              </div>
              <div role="timer" className={`text-5xl font-black tabular-nums ${work ? 'text-ember' : 'text-ember'}`}>{clock(pos.remaining)}</div>
            </div>
            <button className={`${btn} size-14 bg-ember text-bg`} onClick={togglePause} aria-label={timer.pausedAt ? 'Resume' : 'Pause'}>
              {timer.pausedAt ? <Play className="mx-auto" /> : <Pause className="mx-auto" />}
            </button>
            <button className={`${btn} size-14`} onClick={() => setTimer(null)} aria-label="Stop timer">
              <Square className="mx-auto" />
            </button>
          </div>
        ) : (
          <>
            <div className="mb-2 flex gap-2">
              {(['rest', 'rounds'] as const).map((m) => (
                <button key={m} onClick={() => setMode(m)} className={`${btn} flex-1 ${mode === m ? 'border-ember text-ember' : 'text-muted'}`}>
                  {m === 'rest' ? 'Rest timer' : 'Round timer'}
                </button>
              ))}
              {flash && <span className="self-center font-bold text-ember">Done!</span>}
            </div>
            {mode === 'rest' ? (
              <div className="grid grid-cols-4 gap-2">
                {([['60s', 60], ['90s', 90], ['2m', 120], ['3m', 180]] as const).map(([label, s]) => (
                  <button key={label} className={`${btn} bg-card`} onClick={() => start(restPlan(s))}>{label}</button>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button className={`${btn} bg-card`} onClick={() => start(intervalPlan(180, 60, 5))}>Boxing 5×3/1</button>
                  <button className={`${btn} bg-card`} onClick={() => start(intervalPlan(180, 120, 4))}>Speed 4×3/2</button>
                </div>
                <div className="flex items-end gap-2">
                  {([['work', 'Work (s)'], ['rest', 'Rest (s)'], ['rounds', 'Rounds']] as const).map(([k, label]) => (
                    <label key={k} className="min-w-0 flex-1 text-[11px] text-muted">
                      {label}
                      <input inputMode="numeric" value={custom[k]} onChange={(e) => setCustom({ ...custom, [k]: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                        className="min-h-11 w-full rounded-xl border border-line bg-bg text-center text-white" />
                    </label>
                  ))}
                  <button className={`${btn} bg-ember text-bg`}
                    onClick={() => Number(custom.work) > 0 && start(intervalPlan(Number(custom.work), Number(custom.rest), Math.min(Number(custom.rounds), 50)))}>
                    Start
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
