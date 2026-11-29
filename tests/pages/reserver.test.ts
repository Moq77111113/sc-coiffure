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

afterEach(() => vi.unstubAllEnvs())

test('ReserverPageMountsPlanityAppointment', async () => {
  const html = await page()
  expect(html).toContain('id="planity"')
  expect(html).toContain('appointmentContainer')
  expect(html).toContain('polyfills.latest.js')
  expect(html).toContain('app.latest.js')
})

test('ReserverPageOffersPhoneFallback', async () => {
  const html = await page()
  expect(html).toContain('href="tel:+33988048576"')
})

test('ReserverPageLinksPlanityWithoutScript', async () => {
  const html = await page()
  expect(html).toMatch(
    /<noscript>.*href="https:\/\/www\.planity\.com\/sc-coiffure-83500-la-seyne-sur-mer".*<\/noscript>/s,
  )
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
