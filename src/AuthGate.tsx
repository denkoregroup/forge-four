import { isAuthRetryableFetchError } from '@supabase/supabase-js'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { linkProblem } from './auth'
import SignIn from './SignIn'
import { supabase } from './supabase'

interface Account {
  email: string
  signOut: () => void
}
const AccountContext = createContext<Account | null>(null)
/** The signed-in account, or null when the app runs without sign-in. */
export const useAccount = () => useContext(AccountContext)

type Status = { kind: 'loading' } | { kind: 'out'; notice?: string } | { kind: 'in'; email: string }

/** Keeps signed-out visitors on the sign-in screen. Without Supabase keys, only local development skips it. */
export default function AuthGate({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>(supabase ? { kind: 'loading' } : { kind: 'in', email: '' })
  const problem = linkProblem(window.location.hash)

  useEffect(() => {
    if (!supabase) return
    const db = supabase
    let alive = true

    const check = async (userId: string | undefined, email: string | undefined) => {
      if (!userId) return alive && setStatus((s) => (s.kind === 'out' && s.notice ? s : { kind: 'out' }))
      // A deactivated account is signed out. If the check cannot run (offline), the person keeps working.
      const { data } = await db.from('profiles').select('active').eq('id', userId).maybeSingle()
      if (!alive) return
      if (data && data.active === false) {
        await db.auth.signOut()
        return setStatus({ kind: 'out', notice: 'This account is turned off. Ask the owner to turn it back on.' })
      }
      setStatus({ kind: 'in', email: email ?? '' })
    }

    void db.auth.getSession().then(({ data, error }) => {
      // An expired session that cannot be refreshed offline is still saved: let the person keep logging.
      if (error && isAuthRetryableFetchError(error)) return alive && setStatus({ kind: 'in', email: '' })
      return check(data.session?.user.id, data.session?.user.email)
    })
    const { data: sub } = db.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') setStatus((s) => (s.kind === 'out' && s.notice ? s : { kind: 'out' }))
      else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') void check(session?.user.id, session?.user.email)
    })
    return () => {
      alive = false
      sub.subscription.unsubscribe()
    }
  }, [])

  if (!supabase && import.meta.env.PROD) return <p role="alert" className="p-6 text-ember">Sign-in is not set up for this site. Tell the owner.</p>
  if (status.kind === 'loading') return <p className="p-6 text-muted">Loading…</p>
  if (status.kind === 'out') return <SignIn notice={status.notice ?? problem ?? undefined} />
  const account = supabase ? { email: status.email, signOut: () => void supabase!.auth.signOut() } : null
  return <AccountContext.Provider value={account}>{children}</AccountContext.Provider>
}
