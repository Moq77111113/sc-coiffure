import { readdirSync, readFileSync } from 'node:fs'
import { experimental_AstroContainer } from 'astro/container'
import { expect, test } from 'vitest'
import Page from '~/app/layout/Page.astro'
import { weeklyHours } from '~/entities/opening/weekly-hours'

async function page(): Promise<string> {
  const container = await experimental_AstroContainer.create({
    astroConfig: { site: 'https://sccoiffure83.fr' },
  })
  return container.renderToString(Page, {
    props: { title: 'SC Coiffure', description: 'Salon de coiffure à La Seyne-sur-Mer' },
    slots: { default: '<h1>Accueil</h1>' },
    request: new Request('https://sccoiffure83.fr/tarifs'),
  })
}

function jsonLd(html: string): Record<string, unknown> {
  const script = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)
  return JSON.parse(script?.[1] ?? '{}')
}

function pill(html: string): string {
  return html.match(/<header class="pill".*?<\/header>/s)?.[0] ?? ''
}

function actionBar(html: string): string {
  return html.match(/<a class="action".*?<\/a>/s)?.[0] ?? ''
}

test('PageHeadCarriesJsonLd', async () => {
  const schema = jsonLd(await page())
  expect(schema['@type']).toBe('HairSalon')
  expect(schema).toMatchObject({
    hasOfferCatalog: { '@type': 'OfferCatalog', itemListElement: expect.arrayContaining([expect.objectContaining({ '@type': 'Offer' })]) },
    areaServed: expect.arrayContaining([expect.objectContaining({ '@type': 'City' })]),
  })
})

test('PageHeadHasOgImageAndIcon', async () => {
  const html = await page()
  expect(html).toContain('<meta property="og:image" content="https://sccoiffure83.fr/og.jpg">')
  expect(html).toContain('<meta property="og:image:width" content="1200">')
  expect(html).toContain('<meta property="og:image:height" content="630">')
  expect(html).toContain('<meta name="twitter:card" content="summary_large_image">')
  expect(html).toContain('<link rel="icon" href="/favicon.svg" type="image/svg+xml">')
  expect(html).toMatch(/<meta name="theme-color" content="#e8dccb"/)
})

function earlyScript(html: string): string {
  const head = html.match(/<head>(.*?)<\/head>/s)?.[1] ?? ''
  return head.match(/<script>(.*?)<\/script>/s)?.[1] ?? ''
}

function runEarly(script: string, utc: string): { ambiance: string; themeColor: string } {
  const root = { dataset: {} as Record<string, string> }
  const meta = { dataset: { day: '#e8dccb', night: '#16110e' }, content: '', setAttribute: (_: string, value: string) => (meta.content = value) }
  const document = { documentElement: root, querySelector: () => meta }
  const moment = new Date(utc).getTime()
  const Fixed = class extends Date {
    constructor() {
      super(moment)
    }
  }
  new Function('document', 'Date', script)(document, Fixed)
  return { ambiance: root.dataset['ambiance'] ?? '', themeColor: meta.content }
}

test('HeadScriptSetsNightBeforeFirstPaint', async () => {
  const script = earlyScript(await page())
  expect(runEarly(script, '2026-11-29T19:30:00Z')).toEqual({ ambiance: 'night', themeColor: '#16110e' })
  expect(runEarly(script, '2026-11-29T10:00:00Z')).toEqual({ ambiance: 'day', themeColor: '#e8dccb' })
})

test('ThemeColorsAreTheSandTokens', async () => {
  const meta = (await page()).match(/<meta name="theme-color"[^>]*>/)?.[0] ?? ''
  const css = readFileSync('src/app/style/tokens.css', 'utf8')
  expect(meta).toContain(`data-day="${css.match(/:root \{[^}]*--sand: (#[0-9a-f]+);/)?.[1]}"`)
  expect(meta).toContain(`data-night="${nightTokens().match(/--sand: (#[0-9a-f]+);/)?.[1]}"`)
})

test('PageHeadCarriesCanonicalAndOpenGraph', async () => {
  const html = await page()
  expect(html).toContain('<link rel="canonical" href="https://sccoiffure83.fr/tarifs">')
  expect(html).toContain('<meta property="og:url" content="https://sccoiffure83.fr/tarifs">')
  expect(html).toContain('<meta property="og:locale" content="fr_FR">')
  expect(html).toContain('<meta name="description" content="Salon de coiffure à La Seyne-sur-Mer">')
})

test('PageRendersItsContent', async () => {
  const html = await page()
  expect(html).toContain('<h1>Accueil</h1>')
})

test('PillShowsWeeklyHoursWithoutScript', async () => {
  const html = await page()
  expect(pill(html)).toContain(`<span data-label title="${weeklyHours()}"`)
  expect(pill(html)).toContain(`>${weeklyHours()}</span>`)
})

test('PillLogoLinksHome', async () => {
  const html = await page()
  expect(pill(html)).toMatch(/<a class="logo" href="\/" aria-label="Accueil SC Coiffure"[^>]*>\s*<svg[^>]*class="logomark"/)
})

test('PillCallsTheSalon', async () => {
  const html = await page()
  expect(pill(html)).toMatch(/<a class="call" href="tel:\+33988048576" aria-label="Appeler le salon"/)
})

test('ActionBarLeadsToReserver', async () => {
  const html = await page()
  expect(actionBar(html)).toMatch(/^<a class="action" href="\/reserver"[^>]*>Réserver/)
})

test('FocusScrollsClearOfPillAndBookingBar', () => {
  const css = readFileSync('src/app/style/base.css', 'utf8')
  expect(css).toMatch(/html\s*\{[^}]*scroll-padding-block: var\(--pill-clearance\) var\(--bar-clearance\);/)
})

test('PillStatusWrapsInsteadOfTruncating', () => {
  const pill = readFileSync('src/widgets/status-pill/StatusPill.astro', 'utf8')
  expect(pill).toMatch(/\.pill \{[^}]*width: fit-content;/)
  expect(pill).toMatch(/\[data-label\] \{[^}]*text-wrap: balance;/)
})

test('HeadingsBalanceAndBodyTextAvoidsOrphans', () => {
  const css = readFileSync('src/app/style/base.css', 'utf8')
  expect(css).toMatch(/h1,\s*h2,\s*h3 \{[^}]*text-wrap: balance;/)
  expect(css).toMatch(/p,\s*li \{[^}]*text-wrap: pretty;/)
})

test('LinksUseInkColour', () => {
  const css = readFileSync('src/app/style/base.css', 'utf8')
  expect(css).toMatch(/\na \{\s*color: var\(--ink\);/)
})

test('PageOptsIntoOsTextScale', async () => {
  expect(await page()).toContain('<meta name="text-scale" content="scale">')
})

test('FontSizesFollowTextScale', () => {
  const styles = readdirSync('src', { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.astro') || file.endsWith('.css'))
    .map((file) => readFileSync(`src/${file}`, 'utf8'))
    .join('\n')
  expect(styles.match(/font(-size)?:[^;]*\d+px/g) ?? []).toEqual([])
})

test('PageStartsInDayAmbiance', async () => {
  expect(await page()).toMatch(/<html lang="fr" data-ambiance="day"/)
})

function nightTokens(): string {
  const css = readFileSync('src/app/style/tokens.css', 'utf8')
  return css.match(/:root\[data-ambiance='night'\]\s*\{([^}]*)\}/)?.[1] ?? ''
}

test('NightAmbianceTurnsInkIntoCreamText', () => {
  expect(nightTokens()).toMatch(/--ink: #efe8df;/)
  expect(nightTokens()).toMatch(/--sand: #16110e;/)
  expect(nightTokens()).toMatch(/--glass: rgb\(22 17 14/)
})

test('NightAmbianceSwapsTheTextOnInkAndTheButtonOnGlass', () => {
  expect(nightTokens()).toMatch(/--on-ink: #16110e;/)
  expect(nightTokens()).toMatch(/--glass-button: rgb\(255 255 255 \/ 0\.14\);/)
})

function rule(file: string, selector: string): string {
  const css = readFileSync(file, 'utf8')
  const start = css.indexOf(`${selector} {`)
  return css.slice(start, css.indexOf('}', start))
}

test('InkFilledControlsReadTheirTextFromTokens', () => {
  expect(rule('src/widgets/action-bar/ActionBar.astro', '.action')).toContain('color: var(--on-ink);')
  expect(rule('src/widgets/status-pill/StatusPill.astro', '.call')).toContain('background: var(--glass-button);')
})

test('BookingWidgetReadsRoleTokensThatFollowTheNight', () => {
  const booking = rule('src/widgets/booking/BookingModule.astro', '.booking')
  expect(booking).toContain('background: var(--booking-surface);')
  expect(booking).toContain('color: var(--booking-text);')
  expect(nightTokens()).toMatch(/--booking-surface: #1f1814;/)
  expect(nightTokens()).toMatch(/--booking-text: #efe8df;/)
  const css = readFileSync('src/app/style/tokens.css', 'utf8')
  expect(css).toMatch(/--booking-surface: #e8dccb;/)
  expect(css).toMatch(/--booking-text: #1a1412;/)
})
