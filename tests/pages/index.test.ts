import { readFileSync } from 'node:fs'
import { beforeAll, expect, inject, test } from 'vitest'
import { weeklyHours } from '~/entities/opening/weekly-hours'
import { resetNews } from '../supabase/local-supabase'

beforeAll(resetNews)

async function page(): Promise<string> {
  const response = await fetch(inject('site'))
  return response.text()
}

test('HomeStacksCurrentNewsLatestFirst', async () => {
  const html = await page()
  const cards = [...html.matchAll(/<a class="news-card"[^>]*href="\/actus\/([a-z-]+)"/g)].map((match) => match[1])
  expect(cards).toEqual(['horaires-noel', 'ouverture-samedi'])
  const card = html.match(/<a class="news-card"[^>]*href="\/actus\/ouverture-samedi".*?<\/a>/s)?.[0] ?? ''
  expect(card).toContain('Ouvert le samedi')
  expect(card).toContain('Le salon ouvre le samedi.')
})

test('HomeTucksOlderNewsBehindTheFirst', async () => {
  const html = await page()
  const cards = [...html.matchAll(/<a class="news-card"[^>]*>/g)].map((match) => match[0])
  expect(cards[0]).not.toContain('inert')
  expect(cards[1]).toContain('inert')
  const toggle = html.match(/<button[^>]*class="deck-toggle".*?<\/button>/s)?.[0] ?? ''
  expect(toggle).toMatch(/aria-expanded="false"/)
  expect(toggle).toMatch(/aria-label="2 actus"/)
  expect(toggle.match(/class="dot"/g)).toHaveLength(2)
  expect(toggle).not.toContain('+')
})

function section(html: string, marker: string): string {
  const start = html.search(new RegExp(`<section[^>]*${marker}`))
  if (start < 0) {
    return ''
  }
  let depth = 0
  for (const tag of html.slice(start).matchAll(/<\/?section\b/g)) {
    depth += tag[0] === '</section' ? -1 : 1
    if (depth === 0) {
      return html.slice(start, start + tag.index + '</section>'.length)
    }
  }
  return ''
}

function team(html: string): string {
  return section(html, 'aria-labelledby="team"')
}

test('IndexOpensWithNameAndLine', async () => {
  const html = await page()
  expect(html).toMatch(/<h1[^>]*>SC Coiffure<\/h1>/)
  expect(html).toContain('>Salon de coiffure\u00a0· La Seyne-sur-Mer<')
})

function experience(html: string): string {
  return section(html, 'id="experience"')
}

test('ExperienceWrapsEveryServiceStep', async () => {
  const html = experience(await page())
  expect(html).toContain('aria-label="Prestations"')
  expect(html).toMatch(/<div class="mount"/)
  const steps = [...html.matchAll(/<article[^>]*data-step="([a-z]+)"/g)].map((match) => match[1])
  expect(steps).toEqual(['coupe', 'couleur', 'balayage', 'brillance', 'ongles', 'esthetique'])
})

test('ExperienceShowsStillsWithAlt', async () => {
  const html = experience(await page())
  const stills = [...html.matchAll(/<img[^>]*src="(\/stills\/[a-z]+\.webp)"[^>]*alt="([^"]+)"/g)]
  expect(stills.map((match) => match[1])).toEqual(
    ['coupe', 'couleur', 'balayage', 'brillance', 'ongles', 'esthetique'].map((step) => `/stills/${step}.webp`),
  )
  expect(stills[0]?.[2]).toBe('Mèche brune bouclée')
})

test('ExperienceLoadsStillsOnlyWhenShown', async () => {
  const html = experience(await page())
  const loading = [...html.matchAll(/<img[^>]*loading="([a-z]+)"/g)].map((match) => match[1])
  expect(loading).toEqual(['lazy', 'lazy', 'lazy', 'lazy', 'lazy', 'lazy'])
})

test('IndexOrdersSections', async () => {
  const html = await page()
  const positions = ['>SC Coiffure<', 'id="experience"', '>Coupe<', '>Nos marques<', '>Les coulisses<', '>L’équipe<', '>Passez nous voir<'].map(
    (text) => html.indexOf(text),
  )
  expect(positions).not.toContain(-1)
  expect(positions).toEqual([...positions].sort((a, b) => a - b))
})

test('IndexListsEveryService', async () => {
  const html = await page()
  for (const name of ['Coupe', 'Couleur', 'Balayage', 'Brillance', 'Prothésiste ongulaire', 'Esthéticienne']) {
    expect(html).toContain(`>${name}<`)
  }
})

test('IndexTitleLeadsWithLocalQuery', async () => {
  const html = await page()
  expect(html).toContain('<title>SC Coiffure | Salon de coiffure à La Seyne-sur-Mer</title>')
})

test('IndexDescriptionNamesServices', async () => {
  const html = await page()
  expect(html).toContain(
    '<meta name="description" content="Salon de coiffure sur le port de La Seyne-sur-Mer : coupe, couleur, balayage, coiffants Color Wow, Prothésiste ongulaire et Esthéticienne. Réservation en ligne.">',
  )
})

test('IndexListsBrands', async () => {
  const html = await page()
  expect(html).toContain('>L’Oréal Professionnel<')
  expect(html).toContain('>Coloration INOA, sans ammoniaque<')
  expect(html).toContain('>Color Wow<')
  expect(html).toContain('>Coiffants brillance, en vente au salon<')
  expect(html).toContain('>ghd<')
  expect(html).toContain('>Lisseurs et brushing<')
  expect(html).not.toContain('Subtil')
})

test('IndexShowsStartingPrices', async () => {
  const html = await page()
  expect(html).toContain('dès 32\u00a0€')
  expect(html).toContain('dès 48\u00a0€')
  expect(html).toContain('dès 62\u00a0€')
})

test('IndexNamesPartners', async () => {
  const html = await page()
  expect(html).toContain('Avec notre partenaire Jade')
  expect(html).toContain('Avec notre partenaire Diana')
  expect(team(html)).toContain('Prothésiste ongulaire, notre partenaire')
  expect(team(html)).toContain('Esthéticienne, notre partenaire')
  expect(html).not.toContain('indépendante')
})

test('IndexNeverClaimsWalkIns', async () => {
  const html = await page()
  expect(html.toLowerCase()).not.toContain('sans rendez-vous')
})

test('IndexShowsTeamInOrder', async () => {
  const names = [...team(await page()).matchAll(/<h3[^>]*>([^<]+)<\/h3>/g)].map((match) => match[1])
  expect(names).toEqual(['Séverine', 'Cécile', 'Manon', 'Geneviève', 'Jade', 'Diana'])
})

test('IndexLinksIndependentPages', async () => {
  const html = team(await page())
  expect(html).toMatch(
    /<a[^>]*href="https:\/\/www\.planity\.com\/nails-by-jadou-chez-sc-coiffure-manucure-japonaise-russe-83500-la-seyne-sur-mer"[^>]*>Nails by Jadou<\/a>/,
  )
  expect(html).toMatch(/<a[^>]*href="https:\/\/www\.instagram\.com\/nailsbyjadouu\/"[^>]*>@nailsbyjadouu<\/a>/)
  expect(html).toMatch(/<a[^>]*href="https:\/\/www\.instagram\.com\/dsbeautezen\/"[^>]*>@dsbeautezen<\/a>/)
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

function portMap(html: string): string {
  return section(html, 'id="port"')
}

test('PortMapCreditsOpenStreetMap', async () => {
  const html = portMap(await page())
  expect(html).toMatch(/<a[^>]*href="https:\/\/www\.openstreetmap\.org\/copyright"[^>]*>© OpenStreetMap contributors<\/a>/)
})

test('PortMapShowsStillWithAlt', async () => {
  const html = portMap(await page())
  expect(html).toMatch(/<img[^>]*src="\/stills\/port\.webp"[^>]*alt="Maquette du port de La Seyne, le salon au 5 avenue Garibaldi"/)
})

test('PortMapKeepsVisitCard', async () => {
  const html = section(portMap(await page()), 'aria-labelledby="visit"')
  expect(html).toContain('5 Av. Garibaldi')
  expect(html).toContain(`>${weeklyHours()}<`)
  expect(html).toContain('Sur rendez-vous · Planity ou téléphone')
  expect(html).toMatch(/<a[^>]*href="tel:\+33988048576"[^>]*>09 88 04 85 76<\/a>/)
  expect(html).toContain('href="https://www.google.com/maps/dir/?api=1&amp;destination=43.100062,5.882509"')
})

test('NoScriptShowsStills', async () => {
  const html = await page()
  expect(experience(html)).toContain('src="/stills/coupe.webp"')
  expect(portMap(html)).toContain('src="/stills/port.webp"')
  expect(html).not.toContain('<canvas')
})

test('StageSkyFillsTheScreenOnceTheAddressBarHides', () => {
  const css = readFileSync('src/widgets/experience/Experience.astro', 'utf8')
  expect(css).toMatch(/\.stage \{[^}]*height: 100lvh;/)
})
