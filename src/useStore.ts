import { useEffect, useState } from 'react'
import { emptyState, rollOver } from './logic'
import { withSeed } from './seed'
import { localStorageAdapter as storage } from './storage'
import type { AppState } from './types'

export function useStore() {
  const [state, setState] = useState<AppState | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    // On a failed load, state stays null so nothing overwrites the stored data.
    storage.load().then(
      (s) => setState(rollOver(withSeed(s ?? emptyState()), new Date())),
      () => setError('Saved data could not be read. Nothing was overwritten.'),
    )
  }, [])

  useEffect(() => {
    if (state) storage.save(state).catch(() => setError('Could not save. Export a backup from History.'))
  }, [state])

  // A tab left open overnight clears finished entries when it comes back.
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') setState((s) => s && rollOver(s, new Date()))
    }
    document.addEventListener('visibilitychange', refresh)
    return () => document.removeEventListener('visibilitychange', refresh)
  }, [])

  const update = (fn: (s: AppState) => AppState) => setState((s) => (s ? fn(s) : s))
  return { state, update, error }
}
