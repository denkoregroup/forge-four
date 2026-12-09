import { describe, expect, it } from 'vitest'
import { cleanCode, cleanEmail, isCode, isEmail } from './auth'

describe('sign-in input', () => {
  it('accepts normal emails and trims and lowercases them', () => {
    expect(isEmail(' David@Example.com ')).toBe(true)
    expect(cleanEmail(' David@Example.com ')).toBe('david@example.com')
    expect(isEmail('david')).toBe(false)
    expect(isEmail('a b@c.com')).toBe(false)
  })
  it('keeps only the digits of a pasted code', () => {
    expect(cleanCode('123 456')).toBe('123456')
    expect(cleanCode('12-34-56-78-90')).toBe('12345678')
    expect(isCode('123 456')).toBe(true)
    expect(isCode('12345')).toBe(false)
  })
})
