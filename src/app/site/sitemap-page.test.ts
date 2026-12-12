import { expect, test } from 'vitest'
import { listed } from './sitemap-page'

test('SitemapSkipsBackoffice', () => {
  expect(listed('https://sccoiffure83.fr/')).toBe(true)
  expect(listed('https://sccoiffure83.fr/tarifs')).toBe(true)
  expect(listed('https://sccoiffure83.fr/admin')).toBe(false)
  expect(listed('https://sccoiffure83.fr/admin/news')).toBe(false)
})
