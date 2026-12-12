import type { AstroGlobal } from 'astro'
import type { Feed, Outcome } from '~/app/supabase/news-table'
import { secondsToMidnight } from '~/entities/news/paris-date'

export function cacheNews(cache: AstroGlobal['cache'], feed: Feed, at: Date): void {
  if (feed.kind === 'outage') {
    cache.set(false)
    return
  }
  cache.set({ maxAge: secondsToMidnight(at), tags: ['actus'] })
}

export async function invalidateNews(cache: AstroGlobal['cache']): Promise<Outcome> {
  try {
    await cache.invalidate({ tags: 'actus' })
    return { kind: 'ok' }
  } catch (error) {
    return { kind: 'error', message: String((error as Error).message) }
  }
}
