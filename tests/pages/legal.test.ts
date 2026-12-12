import { readFileSync } from 'node:fs'
import { experimental_AstroContainer } from 'astro/container'
import { expect, test } from 'vitest'
import Confidentialite from '~/pages/confidentialite.astro'
import MentionsLegales from '~/pages/mentions-legales.astro'

async function render(page: typeof MentionsLegales, path: string): Promise<string> {
  const container = await experimental_AstroContainer.create({
    astroConfig: { site: 'https://sccoiffure83.fr' },
  })
  return container.renderToString(page, { request: new Request(`https://sccoiffure83.fr${path}`) })
}

test('LegalNoticeKeepsSiret', async () => {
  const html = await render(MentionsLegales, '/mentions-legales')
  expect(html).toContain('981 172 422 00017')
  expect(html).toContain('Péchin Cécile')
})

test('PrivacyPolicyKeepsContact', async () => {
  const html = await render(Confidentialite, '/confidentialite')
  expect(html).toContain('Politique de Confidentialité')
  expect(html).toContain('contact@sccoiffure83.fr')
})

test('LegalTitlesUseDotSeparator', async () => {
  expect(await render(MentionsLegales, '/mentions-legales')).toContain('<title>Mentions légales · SC Coiffure</title>')
  expect(await render(Confidentialite, '/confidentialite')).toContain('<title>Confidentialité · SC Coiffure</title>')
})

test('FooterLinksToEveryPage', async () => {
  const html = await render(MentionsLegales, '/mentions-legales')
  expect(html).toContain('href="/tarifs"')
  expect(html).not.toContain('href="/actus"')
  expect(html).toContain('href="/mentions-legales"')
  expect(html).toContain('href="/confidentialite"')
})

test('FooterSignsWithSalonDetails', async () => {
  const html = (await render(MentionsLegales, '/mentions-legales')).match(/<footer.*<\/footer>/s)?.[0] ?? ''
  expect(html).toContain('5 Av. Garibaldi')
  expect(html).toContain('83500 La Seyne-sur-Mer')
  expect(html).toContain('href="tel:+33988048576"')
  expect(html).toContain('href="https://www.instagram.com/sccoiffure83/"')
  expect(html).toContain('href="https://www.planity.com/sc-coiffure-83500-la-seyne-sur-mer"')
  expect(html).toMatch(/<svg[^>]*class="logomark"/)
  expect(html).toContain(`© ${new Date().getFullYear()} SC Coiffure`)
})

test('OldLegalUrlsRedirect', () => {
  const toml = readFileSync('netlify.toml', 'utf8')
  expect(toml).toMatch(/from = "\/legal"\s+to = "\/mentions-legales"\s+status = 301/)
  expect(toml).toMatch(/from = "\/privacy"\s+to = "\/confidentialite"\s+status = 301/)
})
