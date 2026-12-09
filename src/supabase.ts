import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

/** null when the keys are not set (local work without an account); the app then skips sign-in. */
export const supabase = url && key ? createClient(url, key) : null
