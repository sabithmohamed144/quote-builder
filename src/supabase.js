import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_KEY

export const isConfigured = Boolean(url && key)

// The publishable key is safe in frontend code. Never put the secret or
// service role key here.
export const supabase = isConfigured ? createClient(url, key) : null
