export const cleanEmail = (v: string) => v.trim().toLowerCase()
export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail(v))

/** The error a sign-in link carries back when it is expired or already used, or null for a normal visit. */
export function linkProblem(hash: string): string | null {
  const params = new URLSearchParams(hash.replace(/^#/, ''))
  return params.has('error_code') || params.has('error') ? 'That link did not work. It may have expired. Send a new one.' : null
}
