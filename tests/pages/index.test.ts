import { experimental_AstroContainer } from 'astro/container'
import { expect, test } from 'vitest'
import Index from '~/pages/index.astro'

async function page(): Promise<string> {
  const container = await experimental_AstroContainer.create({
    astroConfig: { site: 'https://sccoiffure83.fr' },
  })
  return container.renderToString(Index, { request: new Request('https://sccoiffure83.fr/') })
}

function team(html: string): string {
  return html.match(/<section[^>]*aria-labelledby="team".*?<\/section>/s)?.[0] ?? ''
}

function visit(html: string): string {
  return html.match(/<section[^>]*aria-labelledby="visit".*?<\/section>/s)?.[0] ?? ''
}

test('IndexOpensWithNameAndLine', async () => {
  const html = await page()
  expect(html).toMatch(/<h1[^>]*>SC Coiffure<\/h1>/)
  expect(html).toContain('>Salon de coiffure · La Seyne-sur-Mer<')
})

test('IndexHasExperienceMount', async () => {
  const html = await page()
  expect(html).toContain('id="experience"')
})

test('IndexOrdersSections', async () => {
  const html = await page()
  const positions = ['>SC Coiffure<', 'id="experience"', '>Coupe<', '>Les coulisses<', '>L’équipe<', '>Passez nous voir<'].map(
    (text) => html.indexOf(text),
  )
  expect(positions).not.toContain(-1)
  expect(positions).toEqual([...positions].sort((a, b) => a - b))
})

test('IndexListsEveryService', async () => {
  const html = await page()
  for (const name of ['Coupe', 'Couleur', 'Balayage', 'Brillance', 'Ongles', 'Esthétique']) {
    expect(html).toContain(`>${name}<`)
  }
})

test('IndexShowsStartingPrices', async () => {
  const html = await page()
  expect(html).toContain('dès 32\u00a0€')
  expect(html).toContain('dès 48\u00a0€')
  expect(html).toContain('dès 62\u00a0€')
})

test('IndexNamesIndependents', async () => {
  const html = await page()
  expect(html).toContain('Avec Jade, indépendante au salon')
  expect(html).toContain('Avec Diana, indépendante au salon')
})

test('IndexNeverClaimsWalkIns', async () => {
  const html = await page()
  expect(html.toLowerCase()).not.toContain('sans rendez-vous')
})

test('IndexShowsTeamWithoutGenevieve', async () => {
  const html = await page()
  for (const name of ['Séverine', 'Cécile', 'Manon']) {
    expect(html).toContain(`>${name}<`)
  }
  expect(html).not.toContain('Geneviève')
})

test('IndexLinksIndependentPages', async () => {
  const html = team(await page())
  expect(html).toMatch(
    /<a[^>]*href="https:\/\/www\.planity\.com\/nails-by-jadou-chez-sc-coiffure-manucure-japonaise-russe-83500-la-seyne-sur-mer"[^>]*>Nails by Jadou<\/a>/,
  )
  expect(html).toMatch(/<a[^>]*href="https:\/\/www\.instagram\.com\/nailsbyjadouu\/"[^>]*>Instagram @nailsbyjadouu<\/a>/)
  expect(html).toMatch(/<a[^>]*href="https:\/\/www\.dsbeautezen\.fr\/"[^>]*>DS Beauté Zen<\/a>/)
})

test('IndexShowsTeamInitials', async () => {
  const html = await page()
  expect(html).toMatch(/<span class="initials"[^>]*>S<\/span>/)
})

test('IndexLinksInstagramBackstage', async () => {
  const html = await page()
  expect(html).toMatch(/<a[^>]*href="https:\/\/www\.instagram\.com\/sccoiffure83\/"[^>]*>Suivre @sccoiffure83<\/a>/)
})

test('IndexShowsVisitDetails', async () => {
  const html = visit(await page())
  expect(html).toContain('5 Av. Garibaldi')
  expect(html).toContain('>Mar–Ven 9h–18h · Sam 9h–17h<')
  expect(html).toContain('Sur rendez-vous · Planity ou téléphone')
  expect(html).toMatch(/<a[^>]*href="tel:\+33988048576"[^>]*>09 88 04 85 76<\/a>/)
  expect(html).toContain('href="https://www.google.com/maps/dir/?api=1&amp;destination=43.100062,5.882509"')
})
