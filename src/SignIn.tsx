import { useEffect, useState } from 'react'
import { cleanEmail, isEmail } from './auth'
import { supabase } from './supabase'

const field = 'min-h-12 w-full rounded-xl border border-line bg-card px-3 text-lg outline-none focus:border-cyan'

/** Sign in with a link sent to your email. Only invited accounts can get one. */
export default function SignIn({ notice }: { notice?: string }) {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(notice ?? '')
  // A notice can arrive while this screen is already showing, such as after an account is turned off.
  useEffect(() => { if (notice) setMessage(notice) }, [notice])

  const send = async () => {
    if (!supabase || !isEmail(email)) return setMessage('Enter your email address.')
    setBusy(true)
    setMessage('')
    // Never creates an account: unknown emails get no link, and the screen says the same thing either way.
    const { error } = await supabase.auth.signInWithOtp({
      email: cleanEmail(email),
      options: { shouldCreateUser: false, emailRedirectTo: window.location.origin },
    })
    setBusy(false)
    if (error && !/signups? not allowed/i.test(error.message)) return setMessage('Could not send the link. Check your connection and try again.')
    setSent(true)
    setMessage('If that email has an account, a sign-in link is on its way. Open it on this phone.')
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-4 px-4">
      <h1 className="text-3xl font-black tracking-tight">Forge <span className="text-cyan">Four</span></h1>
      <p className="text-slate-400">Sign in with the email you were invited with.</p>
      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); void send() }}>
        <label className="block text-sm text-slate-400">Email
          <input className={`${field} mt-1`} type="email" inputMode="email" autoComplete="email" autoCapitalize="none" value={email}
            onChange={(e) => { setEmail(e.target.value); setSent(false) }} />
        </label>
        <button className="min-h-12 w-full rounded-xl bg-cyan font-black text-bg disabled:opacity-50" disabled={busy} type="submit">
          {busy ? 'One moment…' : sent ? 'Send a new link' : 'Send sign-in link'}
        </button>
      </form>
      {message && <p role="status" className="text-sm text-cyan">{message}</p>}
    </main>
  )
}
