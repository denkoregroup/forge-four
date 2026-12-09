export const cleanEmail = (v: string) => v.trim().toLowerCase()
export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail(v))
/** Keeps digits only, so a pasted "123 456" works. */
export const cleanCode = (v: string) => v.replace(/\D/g, '').slice(0, 8)
export const isCode = (v: string) => /^\d{6,8}$/.test(cleanCode(v))
