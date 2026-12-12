import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export function publicClient(): SupabaseClient {
  return createClient(supabaseUrl(), supabaseKey(), { auth: { persistSession: false } })
}

export function supabaseUrl(): string {
  const url = import.meta.env.PUBLIC_SUPABASE_URL
  if (!url) {
    throw new Error('missing PUBLIC_SUPABASE_URL')
  }
  return url
}

export function supabaseKey(): string {
  const key = import.meta.env.PUBLIC_SUPABASE_KEY
  if (!key) {
    throw new Error('missing PUBLIC_SUPABASE_KEY')
  }
  return key
}
