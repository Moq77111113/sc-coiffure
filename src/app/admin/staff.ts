import type { SupabaseClient } from '@supabase/supabase-js'
import { sessionClient, type Visit } from '~/app/supabase/session-client'

export type Staff = { kind: 'staff'; client: SupabaseClient } | { kind: 'visitor' }

export async function staff(visit: Visit): Promise<Staff> {
  const client = sessionClient(visit)
  const { data, error } = await client.auth.getUser()
  if (error || !data.user) {
    return { kind: 'visitor' }
  }
  return { kind: 'staff', client }
}
