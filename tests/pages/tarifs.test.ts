import { readFileSync } from 'node:fs'
import { experimental_AstroContainer } from 'astro/container'
import { expect, test } from 'vitest'
import Tarifs from '~/pages/tarifs.astro'

async function page(): Promise<string> {
  const container = await experimental_AstroContainer.create({
    astroConfig: { site: 'https://sccoiffure83.fr' },
  })
  return container.renderToString(Tarifs, { request: new Request('https://sccoiffure83.fr/tarifs') })
}

test('TarifsTableHasLengthColumns', async () => {
  const html = await page()
  expect(html).toContain('Courts')
  expect(html).toContain('Mi-longs')
  expect(html).toContain('Longs')
})

test('TarifsShowEveryAmount', async () => {
  const html = await page()
  expect(html).toContain('19 €')
  expect(html).toContain('82 €')
})

test('TarifsTableIsAccessible', async () => {
  const html = await page()
  expect(html).toMatch(/<div[^>]*tabindex="0"[^>]*role="region"[^>]*aria-labelledby="price-caption"/)
  expect(html).toMatch(/<caption[^>]*id="price-caption"/)
  expect(html).toContain('scope="col"')
  expect(html).toContain('scope="row"')
})

test('TarifsCellsCarryTheirLengthLabel', async () => {
  const html = await page()
  expect(html).toMatch(/<td[^>]*style="--label: &quot;Courts&quot;"[^>]*>19\u00a0€<\/td>/)
  expect(html).toMatch(/<td[^>]*style="--label: &quot;Longs&quot;"[^>]*>82\u00a0€<\/td>/)
})

test('TarifsTableStacksInNarrowContainer', () => {
  const table = readFileSync('src/widgets/price-table/PriceTable.astro', 'utf8')
  expect(table).toMatch(/container-type: inline-size;/)
  expect(table).toMatch(/@container \(width < 36rem\) \{[^@]*thead \{\s*display: none;[^@]*td::before \{\s*content: var\(--label\);/)
})

test('TarifsStatesBookingOnly', async () => {
  const html = await page()
  expect(html).toContain('Sur rendez-vous · Planity ou téléphone')
})

test('TarifsHeadTargetsLocalSearch', async () => {
  const html = await page()
  expect(html).toContain('<title>Tarifs coiffure à La Seyne-sur-Mer · SC Coiffure</title>')
  expect(html).toContain(
    '<meta name="description" content="Prix des coupes, couleurs et balayages selon la longueur des cheveux. Salon SC Coiffure, sur le port de La Seyne-sur-Mer.">',
  )
})

test('TarifsLinkBackHome', async () => {
  expect(await page()).toMatch(/<a class="home"[^>]*href="\/"[^>]*>[\s\S]*?Accueil/)
})
