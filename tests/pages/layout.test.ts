import { experimental_AstroContainer } from 'astro/container'
import { expect, test } from 'vitest'
import Page from '~/app/layout/Page.astro'

async function page(): Promise<string> {
  const container = await experimental_AstroContainer.create({
    astroConfig: { site: 'https://sccoiffure83.fr' },
  })
  return container.renderToString(Page, {
    props: { title: 'SC Coiffure', description: 'Salon de coiffure à La Seyne-sur-Mer' },
    slots: { default: '<h1>Accueil</h1>' },
    request: new Request('https://sccoiffure83.fr/tarifs/'),
  })
}

function jsonLd(html: string): Record<string, unknown> {
  const script = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)
  return JSON.parse(script?.[1] ?? '{}')
}

test('PageHeadCarriesJsonLd', async () => {
  const html = await page()
  expect(jsonLd(html)['@type']).toBe('HairSalon')
})

test('PageHeadCarriesCanonicalAndOpenGraph', async () => {
  const html = await page()
  expect(html).toContain('<link rel="canonical" href="https://sccoiffure83.fr/tarifs/">')
  expect(html).toContain('<meta property="og:url" content="https://sccoiffure83.fr/tarifs/">')
  expect(html).toContain('<meta property="og:locale" content="fr_FR">')
  expect(html).toContain('<meta name="description" content="Salon de coiffure à La Seyne-sur-Mer">')
})

test('PageRendersItsContent', async () => {
  const html = await page()
  expect(html).toContain('<h1>Accueil</h1>')
})

test('PillShowsWeeklyHoursWithoutScript', async () => {
  const html = await page()
  expect(html).toContain('Mar–Ven 9h–18h · Sam 9h–17h')
})

test('BookingBarLinksPlanityAndPhone', async () => {
  const html = await page()
  expect(html).toContain('href="#a-fournir"')
  expect(html).toContain('href="tel:+33988048576"')
  expect(html).toContain('aria-label="Appeler le salon"')
})
