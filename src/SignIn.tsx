import { useEffect, useState } from 'react'
import { cleanCode, cleanEmail, isCode, isEmail } from './auth'
import { supabase } from './supabase'

const field = 'min-h-12 w-full rounded-xl border border-line bg-card px-3 text-lg outline-none focus:border-cyan'
const primary = 'min-h-12 w-full rounded-xl bg-cyan font-black text-bg disabled:opacity-50'

/** Sign in with a code sent to your email. Only invited accounts can get one. */
export default function SignIn({ notice }: { notice?: string }) {
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(notice ?? '')
  // A notice can arrive while this screen is already showing, such as after an account is turned off.
  useEffect(() => { if (notice) setMessage(notice) }, [notice])

  const send = async () => {
    if (!supabase || !isEmail(email)) return setMessage('Enter your email address.')
    setBusy(true)
    setMessage('')
    // Never creates an account: unknown emails get no code, and the screen says the same thing either way.
    const { error } = await supabase.auth.signInWithOtp({ email: cleanEmail(email), options: { shouldCreateUser: false } })
    setBusy(false)
    if (error && !/signups? not allowed|not found/i.test(error.message)) return setMessage('Could not send the code. Check your connection and try again.')
    setSent(true)
    setMessage('If that email has an account, a code is on its way.')
  }

  const verify = async () => {
    if (!supabase || !isCode(code)) return setMessage('Enter the code from your email.')
    setBusy(true)
    setMessage('')
    const { error } = await supabase.auth.verifyOtp({ email: cleanEmail(email), token: cleanCode(code), type: 'email' })
    setBusy(false)
    if (error) setMessage('That code did not work. Check it, or ask for a new one.')
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-4 px-4">
      <h1 className="text-3xl font-black tracking-tight">Forge <span className="text-cyan">Four</span></h1>
      <p className="text-slate-400">Sign in with the email you were invited with.</p>
      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); void (sent ? verify() : send()) }}>
        <label className="block text-sm text-slate-400">Email
          <input className={`${field} mt-1`} type="email" inputMode="email" autoComplete="email" autoCapitalize="none" value={email} readOnly={sent}
            onChange={(e) => setEmail(e.target.value)} />
        </label>
        {sent && (
          <label className="block text-sm text-slate-400">Code from your email
            <input className={`${field} mt-1 tracking-widest`} inputMode="numeric" autoComplete="one-time-code" autoFocus value={code}
              onChange={(e) => setCode(cleanCode(e.target.value))} />
          </label>
        )}
        <button className={primary} disabled={busy} type="submit">{busy ? 'One moment…' : sent ? 'Sign in' : 'Send code'}</button>
        {sent && <button type="button" className="min-h-11 w-full text-sm text-slate-400" onClick={() => { setSent(false); setCode(''); setMessage('') }}>Use a different email or get a new code</button>}
      </form>
      {message && <p role="status" className="text-sm text-cyan">{message}</p>}
    </main>
  )
}
