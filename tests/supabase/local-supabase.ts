import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { inject } from 'vitest'
import news from '../fixtures/news.json'

const url = 'http://127.0.0.1:54321'

export const staffEmail = 'staff@test.local'

export const staffPassword = 'staff-password'

export function secretClient(): SupabaseClient {
  return createClient(url, inject('supabaseSecret'), { auth: { persistSession: false } })
}

export async function resetNews(): Promise<void> {
  const client = secretClient()
  await client.from('news').delete().neq('slug', '')
  const rows = news.map(({ from, until, ...rest }, index) => ({
    ...rest,
    from_date: from,
    until_date: until,
    created_at: new Date(Date.UTC(2026, 0, 1) + index).toISOString(),
  }))
  const { error } = await client.from('news').insert(rows)
  if (error) {
    throw new Error(error.message)
  }
}

export async function staffClient(): Promise<SupabaseClient> {
  await secretClient().auth.admin.createUser({ email: staffEmail, password: staffPassword, email_confirm: true })
  const client = createClient(url, import.meta.env.PUBLIC_SUPABASE_KEY, { auth: { persistSession: false } })
  const { error } = await client.auth.signInWithPassword({ email: staffEmail, password: staffPassword })
  if (error) {
    throw new Error(error.message)
  }
  return client
}
