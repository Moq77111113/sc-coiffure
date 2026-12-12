import { execFileSync } from 'node:child_process'
import type { TestProject } from 'vitest/node'
import { startSite } from './astro-server'

const port = 4398

export default async function setup(project: TestProject): Promise<() => Promise<void>> {
  const site = await startSite(port, {
    PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54321',
    PUBLIC_SUPABASE_KEY: 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH',
    PUBLIC_PLANITY_KEY: 'dummy-key',
  })
  project.provide('site', site.url)
  project.provide('supabaseSecret', localSecret())
  return site.stop
}

declare module 'vitest' {
  export interface ProvidedContext {
    site: string
    supabaseSecret: string
  }
}

function localSecret(): string {
  const status = execFileSync('node_modules/.bin/supabase', ['status', '-o', 'json'], { encoding: 'utf8' })
  const secret = (JSON.parse(status.slice(status.indexOf('{'))) as { SECRET_KEY?: string }).SECRET_KEY
  if (!secret) {
    throw new Error('missing SECRET_KEY in supabase status, run pnpm db:start')
  }
  return secret
}
