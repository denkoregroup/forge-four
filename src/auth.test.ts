import { describe, expect, it } from 'vitest'
import { cleanEmail, isEmail, linkProblem } from './auth'

describe('sign-in input', () => {
  it('accepts normal emails and trims and lowercases them', () => {
    expect(isEmail(' David@Example.com ')).toBe(true)
    expect(cleanEmail(' David@Example.com ')).toBe('david@example.com')
    expect(isEmail('david')).toBe(false)
    expect(isEmail('a b@c.com')).toBe(false)
  })
  it('spots an expired or used sign-in link, and ignores a normal visit', () => {
    expect(linkProblem('#error=access_denied&error_code=otp_expired&error_description=expired')).toMatch(/did not work/)
    expect(linkProblem('#access_token=abc&type=magiclink')).toBeNull()
    expect(linkProblem('')).toBeNull()
  })
})
