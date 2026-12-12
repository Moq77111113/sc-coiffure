import { createServerClient, parseCookieHeader } from '@supabase/ssr'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { AstroCookies } from 'astro'
import { supabaseKey, supabaseUrl } from './public-client'

const netlifyFunctionLimit = 10_000

const authDeadline = netlifyFunctionLimit / 2

export type Visit = { request: Request; cookies: AstroCookies }

export function sessionClient({ request, cookies }: Visit): SupabaseClient {
  return createServerClient(supabaseUrl(), supabaseKey(), {
    global: { fetch: boundedFetch },
    cookies: {
      getAll: () =>
        parseCookieHeader(request.headers.get('Cookie') ?? '').map(({ name, value }) => ({ name, value: value ?? '' })),
      setAll: (list) => list.forEach(({ name, value, options }) => cookies.set(name, value, options)),
    },
  })
}

function boundedFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  return fetch(input, { ...init, signal: AbortSignal.timeout(authDeadline) })
}
