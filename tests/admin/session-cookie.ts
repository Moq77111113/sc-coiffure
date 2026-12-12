import { createServerClient } from '@supabase/ssr'
import { secretClient, staffEmail, staffPassword } from '../supabase/local-supabase'

export async function sessionCookie(): Promise<string> {
  await secretClient().auth.admin.createUser({ email: staffEmail, password: staffPassword, email_confirm: true })
  const jar = new Map<string, string>()
  const client = createServerClient(import.meta.env.PUBLIC_SUPABASE_URL, import.meta.env.PUBLIC_SUPABASE_KEY, {
    cookies: {
      getAll: () => [...jar].map(([name, value]) => ({ name, value })),
      setAll: (cookies) => cookies.forEach(({ name, value }) => jar.set(name, value)),
    },
  })
  const { error } = await client.auth.signInWithPassword({ email: staffEmail, password: staffPassword })
  if (error) {
    throw new Error(error.message)
  }
  return [...jar].map(([name, value]) => `${name}=${value}`).join('; ')
}
