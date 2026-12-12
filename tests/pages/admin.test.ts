import { beforeEach, expect, inject, test } from 'vitest'
import { readNews } from '~/app/supabase/news-table'
import { publicClient } from '~/app/supabase/public-client'
import type { News } from '~/entities/news/news'
import { emptyMailbox, lastCode } from '../admin/mailbox'
import { sessionCookie } from '../admin/session-cookie'
import { resetNews, secretClient, staffEmail, staffPassword } from '../supabase/local-supabase'

beforeEach(async () => {
  await resetNews()
  await emptyMailbox()
  await secretClient().auth.admin.createUser({ email: staffEmail, password: staffPassword, email_confirm: true })
})

function post(path: string, fields: Record<string, string>, cookie = ''): Promise<Response> {
  const site = inject('site')
  return fetch(`${site}${path}`, {
    method: 'POST',
    redirect: 'manual',
    headers: { Origin: site, Cookie: cookie },
    body: new URLSearchParams(fields),
  })
}

async function news(): Promise<News[]> {
  const feed = await readNews(publicClient())
  if (feed.kind === 'outage') {
    return []
  }
  return feed.news
}

function setCookies(response: Response): string {
  return response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(';')[0])
    .join('; ')
}

test('AdminAsksVisitorForEmail', async () => {
  const response = await fetch(`${inject('site')}/admin`, { redirect: 'manual' })
  expect(response.status).toBe(200)
  const html = await response.text()
  expect(html).toMatch(/<input[^>]*type="email"[^>]*name="email"/)
  expect(html).not.toContain('Nouvelle actu')
})

test('SignInWithEmailedCodeOpensAdmin', async () => {
  const sent = await post('/admin', { email: staffEmail })
  expect(sent.status).toBe(303)
  expect(sent.headers.get('location')).toBe(`/admin/code?email=${encodeURIComponent(staffEmail)}`)
  const verified = await post('/admin/code', { email: staffEmail, code: await lastCode(staffEmail) })
  expect(verified.status).toBe(303)
  expect(verified.headers.get('location')).toBe('/admin')
  const admin = await fetch(`${inject('site')}/admin`, { headers: { Cookie: setCookies(verified) } })
  expect(admin.status).toBe(200)
  expect(await admin.text()).toMatch(/<h1[^>]*>Actus<\/h1>/)
})

test('SignInRefusesUnknownAddress', async () => {
  const response = await post('/admin', { email: 'inconnu@test.local' })
  expect(response.status).toBe(200)
  expect(await response.text()).toContain('Adresse inconnue')
})

test('CodeFieldTakesAnySupabaseCodeLength', async () => {
  const html = await (await fetch(`${inject('site')}/admin/code?email=${staffEmail}`)).text()
  const field = html.match(/<input[^>]*name="code"[^>]*>/)?.[0] ?? ''
  expect(field).toContain('pattern="[0-9]{6,10}"')
  expect(field).toContain('maxlength="10"')
})

test('SignInRefusesWrongCode', async () => {
  const response = await post('/admin/code', { email: staffEmail, code: '000000' })
  expect(response.status).toBe(200)
  expect(await response.text()).toContain('Code invalide')
})

test('AdminPagesAreNoindex', async () => {
  const html = await (await fetch(`${inject('site')}/admin`)).text()
  expect(html).toContain('<meta name="robots" content="noindex">')
})

test('AdminListsNewsWithEditLinks', async () => {
  const html = await (await fetch(`${inject('site')}/admin`, { headers: { Cookie: await sessionCookie() } })).text()
  expect(html).toContain('href="/admin/news"')
  expect(html).toContain('href="/admin/news?slug=ouverture-samedi"')
  expect(html).toContain('href="/admin/news?slug=fermeture-ete"')
})

test('AdminShowsEachNewsPhase', async () => {
  const html = await (await fetch(`${inject('site')}/admin`, { headers: { Cookie: await sessionCookie() } })).text()
  const phases = [...html.matchAll(/<span class="phase[^"]*"[^>]*>([^<]+)</g)].map((match) => match[1])
  expect(phases).toEqual(['À venir', 'En ligne', 'En ligne', 'Terminée'])
})

test('WriteWithoutSessionSavesNothing', async () => {
  const saved = await post('/admin/news', { title: 'Intrus', text: 'x', from: '2099-01-01', until: '2099-01-02' })
  expect(saved.status).toBe(302)
  expect(saved.headers.get('location')).toBe('/admin')
  const removed = await post('/admin/delete', { slug: 'ouverture-samedi' })
  expect(removed.status).toBe(302)
  expect((await news()).map((item) => item.slug)).toEqual(['a-venir', 'horaires-noel', 'ouverture-samedi', 'fermeture-ete'])
})

test('StaffPublishesNews', async () => {
  const response = await post(
    '/admin/news',
    { title: 'Travaux janvier', text: 'Fermé du 5 au 17.', from: '2099-01-05', until: '2099-01-18' },
    await sessionCookie(),
  )
  expect(response.status).toBe(303)
  expect(response.headers.get('location')).toBe('/admin')
  expect(await news()).toContainEqual({
    slug: 'travaux-janvier',
    title: 'Travaux janvier',
    text: 'Fermé du 5 au 17.',
    from: '2099-01-05',
    until: '2099-01-18',
  })
})

test('StaffEditKeepsSlug', async () => {
  const response = await post(
    '/admin/news?slug=ouverture-samedi',
    { title: 'Ouvert aussi le lundi', text: 'Nouveau texte.', from: '2026-01-10', until: '2099-06-30' },
    await sessionCookie(),
  )
  expect(response.status).toBe(303)
  expect(await news()).toContainEqual({
    slug: 'ouverture-samedi',
    title: 'Ouvert aussi le lundi',
    text: 'Nouveau texte.',
    from: '2026-01-10',
    until: '2099-06-30',
  })
})

test('StaffSeesProblemAndTypedValues', async () => {
  const response = await post('/admin/news', { title: '', text: 'Gardé', from: '2099-01-01', until: '2099-01-02' }, await sessionCookie())
  expect(response.status).toBe(200)
  const html = await response.text()
  expect(html).toContain('Titre manquant')
  expect(html).toMatch(/<textarea[^>]*>Gardé<\/textarea>/)
})

test('StaffDeletesNews', async () => {
  const response = await post('/admin/delete', { slug: 'ouverture-samedi' }, await sessionCookie())
  expect(response.status).toBe(303)
  expect(response.headers.get('location')).toBe('/admin')
  expect((await news()).map((item) => item.slug)).toEqual(['a-venir', 'horaires-noel', 'fermeture-ete'])
})
