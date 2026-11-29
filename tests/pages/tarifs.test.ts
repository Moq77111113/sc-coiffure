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
  expect(html).toContain('<caption')
  expect(html).toContain('scope="col"')
  expect(html).toContain('scope="row"')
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
