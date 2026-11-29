import { readFileSync } from 'node:fs'
import { experimental_AstroContainer } from 'astro/container'
import { afterEach, expect, test, vi } from 'vitest'
import { bookingKey } from '~/entities/salon/booking-key'
import Reserver from '~/pages/reserver.astro'

async function page(): Promise<string> {
  const container = await experimental_AstroContainer.create({
    astroConfig: { site: 'https://sccoiffure83.fr' },
  })
  return container.renderToString(Reserver, {
    request: new Request('https://sccoiffure83.fr/reserver'),
  })
}

type Planity = { primaryColor?: string }

function planity(html: string): Planity {
  const script = html.match(/<script>([^<]*window\.planity[^<]*)<\/script>/)?.[1] ?? ''
  const window: { planity?: Planity } = {}
  const page = { documentElement: {}, getElementById: () => null }
  const style = () => ({ getPropertyValue: (name: string) => (name === '--booking-text' ? ' #abcdef ' : '') })
  new Function('window', 'document', 'getComputedStyle', script)(window, page, style)
  return window.planity ?? {}
}

function noscript(html: string): string {
  return html.match(/<noscript>.*?<\/noscript>/s)?.[0] ?? ''
}

afterEach(() => vi.unstubAllEnvs())

test('ReserverPageMountsPlanityAppointment', async () => {
  const html = await page()
  expect(html).toContain('appointmentContainer')
  expect(html).toContain('polyfills.latest.js')
  expect(html).toContain('app.latest.js')
})

test('ReserverPageShowsLoadingLine', async () => {
  const html = await page()
  expect(html).toMatch(/<div id="planity"[^>]*>\s*<p[^>]*>Chargement des disponibilités…<\/p>\s*<\/div>/)
})

test('ReserverPageDeclaresPlanityBeforeItsScripts', async () => {
  const html = await page()
  const config = html.indexOf('window.planity')
  expect(config).not.toBe(-1)
  expect(config).toBeLessThan(html.indexOf('polyfills.latest.js'))
})

test('PlanityPrimaryColourComesFromTheBookingTextToken', async () => {
  expect(planity(await page()).primaryColor).toBe('#abcdef')
})

test('ReserverPagePassesBookingKey', async () => {
  const html = await page()
  expect(html).toContain('"dummy-key"')
})

test('ReserverHeadTargetsLocalSearch', async () => {
  const html = await page()
  expect(html).toContain('<title>Réserver chez SC Coiffure · La Seyne-sur-Mer</title>')
  expect(html).toContain(
    '<meta name="description" content="Prenez rendez-vous en ligne au salon SC Coiffure, sur le port de La Seyne-sur-Mer.">',
  )
})

test('ReserverPageOffersPhoneFallback', async () => {
  const html = await page()
  expect(html).toContain('href="tel:+33988048576"')
})

test('ReserverPageLinksPlanityWithoutScript', async () => {
  const html = noscript(await page())
  expect(html).toContain('href="https://www.planity.com/sc-coiffure-83500-la-seyne-sur-mer"')
  expect(html).toContain('href="tel:+33988048576"')
})

test('BookingKeyReturnsConfiguredKey', () => {
  vi.stubEnv('PUBLIC_PLANITY_KEY', 'dummy-key')
  expect(bookingKey()).toBe('dummy-key')
})

test('BookingKeyMissingFailsProductionBuild', () => {
  vi.stubEnv('PUBLIC_PLANITY_KEY', '')
  vi.stubEnv('PROD', true)
  expect(() => bookingKey()).toThrow('missing PUBLIC_PLANITY_KEY')
})

test('ReserverHidesLoadingLineWithoutScript', () => {
  const component = readFileSync('src/widgets/booking/BookingModule.astro', 'utf8')
  expect(component).toMatch(/@media \(scripting: none\) \{\s*#planity \{\s*display: none;\s*\}\s*\}/)
})

test('ReserverKeepsPlanityInsideColumn', async () => {
  expect(await page()).toMatch(/<div class="booking"[^>]*>\s*<div id="planity"/)
  const component = readFileSync('src/widgets/booking/BookingModule.astro', 'utf8')
  expect(component).toMatch(
    /\.booking :global\(\.planity_appointment_mobile_container\) \{\s*width: auto;\s*margin-inline: 0;\s*\}/,
  )
})

test('ReserverActionBarCallsTheSalon', async () => {
  const bars = [...(await page()).matchAll(/<a class="action" href="([^"]*)"[^>]*>([^<]*)/g)]
  expect(bars.map(([, href, label]) => [href, label])).toEqual([['tel:+33988048576', 'Appeler le salon']])
})

test('ReserverLinksBackHomeAndCallsAsAButton', async () => {
  const html = await page()
  expect(html).toMatch(/<a class="home"[^>]*href="\/"[^>]*>[\s\S]*?Accueil/)
  expect(html).toMatch(/Plutôt par téléphone : <a class="button"[^>]*href="tel:\+33988048576"[^>]*>09 88 04 85 76<\/a>/)
})
