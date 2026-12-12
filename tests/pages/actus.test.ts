import { beforeEach, expect, inject, test } from 'vitest'
import { resetNews, secretClient } from '../supabase/local-supabase'

beforeEach(resetNews)

async function get(path: string): Promise<{ status: number; html: string }> {
  const response = await fetch(`${inject('site')}${path}`)
  return { status: response.status, html: await response.text() }
}

function jsonLd(html: string): unknown[] {
  return [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((match) => JSON.parse(match[1] ?? '{}'))
}

test('ActuShowsParagraphsAndPosting', async () => {
  const { status, html } = await get('/actus/ouverture-samedi')
  expect(status).toBe(200)
  expect(html).toMatch(/<h1[^>]*>Ouvert le samedi<\/h1>/)
  expect(html).toContain('<meta name="description" content="Le salon ouvre le samedi.">')
  expect(html).toMatch(/<p[^>]*>Le salon ouvre le samedi\.<\/p>\s*<p[^>]*>De 9 h à 17 h\.<\/p>/)
  expect(html).toMatch(/<time[^>]*datetime="2026-01-10"/)
  expect(jsonLd(html)).toContainEqual(expect.objectContaining({ '@type': 'BlogPosting', headline: 'Ouvert le samedi' }))
})

test('ActuEscapesHtmlInText', async () => {
  await secretClient()
    .from('news')
    .update({ text: '"><script>alert(1)</script>' })
    .eq('slug', 'ouverture-samedi')
  const { html } = await get('/actus/ouverture-samedi')
  expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
  expect(html).not.toContain('"><script>alert(1)')
})

test('ActuAnswers404ForUnknownSlug', async () => {
  const { status, html } = await get('/actus/inconnue')
  expect(status).toBe(404)
  expect(html).toContain('Actu introuvable')
  expect(html).not.toContain('href="/actus"')
})

test('ActuAnswers410OnceEnded', async () => {
  const { status, html } = await get('/actus/fermeture-ete')
  expect(status).toBe(410)
  expect(html).toContain('Actu terminée')
  expect(html).not.toContain('deux semaines en août')
})

test('ActuStaysHiddenBeforeItsStart', async () => {
  const { status, html } = await get('/actus/a-venir')
  expect(status).toBe(404)
  expect(html).not.toContain('Une surprise.')
})

test('SitemapListsCurrentNewsOnly', async () => {
  const response = await fetch(`${inject('site')}/sitemap-actus.xml`)
  expect(response.headers.get('content-type')).toContain('application/xml')
  const xml = await response.text()
  expect(xml).not.toContain('<loc>https://sccoiffure83.fr/actus</loc>')
  expect(xml).toContain('<loc>https://sccoiffure83.fr/actus/ouverture-samedi</loc><lastmod>2026-01-10</lastmod>')
  expect(xml).toContain('<loc>https://sccoiffure83.fr/actus/horaires-noel</loc>')
  expect(xml).not.toContain('fermeture-ete')
  expect(xml).not.toContain('a-venir')
})
