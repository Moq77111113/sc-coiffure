import { createClient } from '@supabase/supabase-js'
import { beforeEach, expect, test } from 'vitest'
import type { News } from '~/entities/news/news'
import { resetNews, staffClient } from '../../../tests/supabase/local-supabase'
import { deleteNews, readNews, saveNews } from './news-table'
import { publicClient } from './public-client'

const sample: News = {
  slug: 'travaux-janvier',
  title: 'Fermé pour travaux',
  text: 'Réouverture le 18 janvier.',
  published: '2026-12-12T10:00:00+00:00',
  bannerUntil: '2027-01-18',
}

beforeEach(resetNews)

async function slugs(): Promise<string[]> {
  const feed = await readNews(publicClient())
  if (feed.kind === 'outage') {
    return []
  }
  return feed.news.map((news) => news.slug)
}

test('ReadNewsListsNewestFirst', async () => {
  expect(await readNews(publicClient())).toMatchObject({
    kind: 'news',
    news: [
      { slug: 'ouverture-samedi', bannerUntil: '2099-12-31', published: '2026-01-10T09:00:00+00:00' },
      { slug: 'fermeture-ete' },
    ],
  })
})

test('VisitorCannotWriteNews', async () => {
  await deleteNews(publicClient(), 'ouverture-samedi')
  expect(await saveNews(publicClient(), sample)).toMatchObject({ kind: 'error' })
  expect(await slugs()).toEqual(['ouverture-samedi', 'fermeture-ete'])
})

test('StaffSavesAndDeletesNews', async () => {
  const staff = await staffClient()
  expect(await saveNews(staff, sample)).toEqual({ kind: 'ok' })
  expect(await deleteNews(staff, 'ouverture-samedi')).toEqual({ kind: 'ok' })
  expect(await slugs()).toEqual(['travaux-janvier', 'fermeture-ete'])
})

test('StaffEditReplacesNewsWithSameSlug', async () => {
  const staff = await staffClient()
  await saveNews(staff, { ...sample, slug: 'ouverture-samedi', published: '2026-01-10T09:00:00+00:00' })
  expect(await readNews(publicClient())).toMatchObject({ news: [{ slug: 'ouverture-samedi', title: sample.title }, {}] })
})

test('ReadNewsReportsOutageWithinTwoSeconds', async () => {
  const start = performance.now()
  expect(await readNews(createClient('http://10.255.255.1', 'key'))).toEqual({ kind: 'outage' })
  expect(performance.now() - start).toBeLessThan(2500)
})
