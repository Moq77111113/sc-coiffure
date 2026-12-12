import { afterAll, beforeAll, expect, test } from 'vitest'
import { type Site, startDeadline, startSite } from '../server/astro-server'

let site: Site

beforeAll(async () => {
  site = await startSite(4397, {
    PUBLIC_SUPABASE_URL: 'http://10.255.255.1',
    PUBLIC_SUPABASE_KEY: 'key',
    PUBLIC_PLANITY_KEY: 'dummy-key',
  })
}, startDeadline)

afterAll(() => site.stop())

test('HomeSkipsBannerDuringOutage', async () => {
  const response = await fetch(site.url)
  expect(response.status).toBe(200)
  expect(await response.text()).not.toContain('<a class="news-banner"')
})

test('ActuAnswers503DuringOutage', async () => {
  const response = await fetch(`${site.url}/actus/ouverture-samedi`)
  expect(response.status).toBe(503)
  expect(await response.text()).toContain('Actus indisponibles')
})

test('SitemapAnswers503DuringOutage', async () => {
  expect((await fetch(`${site.url}/sitemap-actus.xml`)).status).toBe(503)
})

test('SignInNamesUnreachableServiceWithinFiveSeconds', { timeout: 10_000 }, async () => {
  const start = performance.now()
  const response = await fetch(`${site.url}/admin`, {
    method: 'POST',
    headers: { Origin: site.url },
    body: new URLSearchParams({ email: 'staff@test.local' }),
  })
  expect(await response.text()).toContain('Service indisponible')
  expect(performance.now() - start).toBeLessThan(6000)
})
