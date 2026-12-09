import { parseBackup } from './logic'
import type { AppState } from './types'

/** Swap this implementation (e.g. for Supabase) without touching the UI. */
export interface StorageAdapter {
  load(): Promise<AppState | null>
  save(state: AppState): Promise<void>
}

const KEY = 'forge-four:v1'

export const localStorageAdapter: StorageAdapter = {
  async load() {
    const raw = localStorage.getItem(KEY)
    return raw ? parseBackup(raw) : null
  },
  async save(state) {
    localStorage.setItem(KEY, JSON.stringify(state))
  },
}
