import { expect, test } from 'vitest'
import { banner } from './banner'
import news from './banner.test.json'

test('BannerShowsNewestCurrentNews', () => {
  expect(banner(news, '2026-12-11')?.slug).toBe('c')
})

test('BannerKeepsNewsOnItsLastDay', () => {
  expect(banner(news, '2026-12-15')?.slug).toBe('c')
})

test('BannerSkipsEndedNews', () => {
  expect(banner(news, '2026-12-16')?.slug).toBe('a')
  expect(banner(news, '2026-12-21')).toBeUndefined()
})
