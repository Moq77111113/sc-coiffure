import { expect, test } from 'vitest'
import { defaultBannerUntil, draft } from './draft'

function form(fields: Record<string, string>): FormData {
  const data = new FormData()
  for (const [name, value] of Object.entries(fields)) {
    data.set(name, value)
  }
  return data
}

test('DraftReadsTrimmedFields', () => {
  expect(draft(form({ title: ' Travaux ', text: 'Fermé', bannerUntil: '2026-12-20' }), '2026-12-12')).toEqual({
    kind: 'valid',
    title: 'Travaux',
    text: 'Fermé',
    bannerUntil: '2026-12-20',
  })
})

test.each([
  [{ title: '', text: 'x', bannerUntil: '2026-12-20' }, 'Titre manquant'],
  [{ title: 'x'.repeat(81), text: 'x', bannerUntil: '2026-12-20' }, 'Titre trop long'],
  [{ title: 'x', text: ' ', bannerUntil: '2026-12-20' }, 'Texte manquant'],
  [{ title: 'x', text: 'x'.repeat(2001), bannerUntil: '2026-12-20' }, 'Texte trop long'],
  [{ title: 'x', text: 'x', bannerUntil: '2026-13-40' }, 'Date invalide'],
  [{ title: 'x', text: 'x' }, 'Date invalide'],
  [{ title: 'x', text: 'x', bannerUntil: '2026-12-11' }, 'Date passée'],
])('DraftNamesTheProblem %#', (fields, problem) => {
  expect(draft(form(fields), '2026-12-12')).toEqual({ kind: 'invalid', problem })
})

test('DefaultBannerUntilAddsFourteenDays', () => {
  expect(defaultBannerUntil('2026-12-25')).toBe('2027-01-08')
})
