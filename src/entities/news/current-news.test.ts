import { expect, test } from 'vitest'
import { currentNews } from './current-news'
import news from './current-news.test.json'

test('CurrentNewsKeepsOnlineNewsInOrder', () => {
  expect(currentNews(news, '2026-12-12').map((item) => item.slug)).toEqual(['newest', 'oldest'])
})

test('CurrentNewsIsEmptyBetweenPeriods', () => {
  expect(currentNews(news, '2027-01-01')).toEqual([])
})
