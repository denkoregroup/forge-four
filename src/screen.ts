import { PROGRAM } from './program'

export type View = 'home' | 'workout' | 'history' | 'progress'
export interface Screen { view: View; dayId: string }

// Kept for the tab only: a reload stays put, a fresh visit starts at home.
const KEY = 'forge-four:screen'
const VIEWS: View[] = ['home', 'workout', 'history', 'progress']

export function parseScreen(raw: string | null): Screen {
  try {
    const s = JSON.parse(raw ?? '') as Screen
    if (VIEWS.includes(s.view) && PROGRAM.some((d) => d.id === s.dayId)) return { view: s.view, dayId: s.dayId }
  } catch {
    // nothing saved, or not readable
  }
  return { view: 'home', dayId: PROGRAM[0].id }
}

export function loadScreen(): Screen {
  try {
    return parseScreen(sessionStorage.getItem(KEY))
  } catch {
    return parseScreen(null)
  }
}

export function saveScreen(screen: Screen) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(screen))
  } catch {
    // storage can be blocked; the app still works without it
  }
}
