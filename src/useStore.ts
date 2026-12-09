import { useEffect, useState } from 'react'
import { emptyState } from './logic'
import { localStorageAdapter as storage } from './storage'
import type { AppState } from './types'

export function useStore() {
  const [state, setState] = useState<AppState | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    // On a failed load, state stays null so nothing overwrites the stored data.
    storage.load().then(
      (s) => setState(s ?? emptyState()),
      () => setError('Saved data could not be read. Nothing was overwritten.'),
    )
  }, [])

  useEffect(() => {
    if (state) storage.save(state).catch(() => setError('Could not save. Export a backup from History.'))
  }, [state])

  const update = (fn: (s: AppState) => AppState) => setState((s) => (s ? fn(s) : s))
  return { state, update, error }
}
