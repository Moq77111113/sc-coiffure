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
  from: '2026-12-12',
  until: '2027-01-18',
}

beforeEach(resetNews)

async function slugs(): Promise<string[]> {
  const feed = await readNews(publicClient())
  if (feed.kind === 'outage') {
    return []
  }
  return feed.news.map((news) => news.slug)
}

test('ReadNewsListsLatestStartFirst', async () => {
  expect(await slugs()).toEqual(['a-venir', 'horaires-noel', 'ouverture-samedi', 'fermeture-ete'])
  expect(await readNews(publicClient())).toMatchObject({
    news: [{}, { slug: 'horaires-noel', from: '2026-02-01', until: '2099-12-31' }, {}, {}],
  })
})

test('ReadNewsBreaksSameStartByLatestCreation', async () => {
  const staff = await staffClient()
  await saveNews(staff, { ...sample, slug: 'meme-jour', from: '2026-02-01' })
  expect((await slugs()).slice(1, 3)).toEqual(['meme-jour', 'horaires-noel'])
})

test('VisitorCannotWriteNews', async () => {
  await deleteNews(publicClient(), 'ouverture-samedi')
  expect(await saveNews(publicClient(), sample)).toMatchObject({ kind: 'error' })
  expect(await slugs()).toEqual(['a-venir', 'horaires-noel', 'ouverture-samedi', 'fermeture-ete'])
})

test('StaffSavesAndDeletesNews', async () => {
  const staff = await staffClient()
  expect(await saveNews(staff, sample)).toEqual({ kind: 'ok' })
  expect(await deleteNews(staff, 'ouverture-samedi')).toEqual({ kind: 'ok' })
  expect(await slugs()).toEqual(['a-venir', 'travaux-janvier', 'horaires-noel', 'fermeture-ete'])
})

test('StaffEditReplacesNewsWithSameSlug', async () => {
  const staff = await staffClient()
  await saveNews(staff, { ...sample, slug: 'ouverture-samedi', from: '2026-01-10' })
  expect(await readNews(publicClient())).toMatchObject({ news: [{}, {}, { slug: 'ouverture-samedi', title: sample.title }, {}] })
})

test('ReadNewsReportsOutageWithinTwoSeconds', async () => {
  const start = performance.now()
  expect(await readNews(createClient('http://10.255.255.1', 'key'))).toEqual({ kind: 'outage' })
  expect(performance.now() - start).toBeLessThan(2500)
})
