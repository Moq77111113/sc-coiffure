import type { AstroGlobal } from 'astro'
import { expect, test } from 'vitest'
import { cacheNews, invalidateNews } from './news-cache'

function recordingCache(): { cache: AstroGlobal['cache']; settings: unknown[] } {
  const settings: unknown[] = []
  const cache = { set: (input: unknown) => settings.push(input) } as unknown as AstroGlobal['cache']
  return { cache, settings }
}

test('CacheNewsLastsUntilParisMidnight', () => {
  const { cache, settings } = recordingCache()
  cacheNews(cache, { kind: 'news', news: [] }, new Date('2026-12-12T22:59:00Z'))
  expect(settings).toEqual([{ maxAge: 60, tags: ['actus'] }])
})

test('CacheNewsSkipsOutage', () => {
  const { cache, settings } = recordingCache()
  cacheNews(cache, { kind: 'outage' }, new Date('2026-12-12T22:59:00Z'))
  expect(settings).toEqual([false])
})

test('InvalidateNewsSurvivesPurgeFailure', async () => {
  const cache = {
    invalidate: async () => {
      throw new Error('purge refused')
    },
  } as unknown as AstroGlobal['cache']
  await expect(invalidateNews(cache)).resolves.toEqual({ kind: 'error', message: 'purge refused' })
})

test('InvalidateNewsPurgesActusTag', async () => {
  const purged: unknown[] = []
  const cache = { invalidate: async (input: unknown) => purged.push(input) } as unknown as AstroGlobal['cache']
  await expect(invalidateNews(cache)).resolves.toEqual({ kind: 'ok' })
  expect(purged).toEqual([{ tags: 'actus' }])
})
