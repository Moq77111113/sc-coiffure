import { expect, test } from 'vitest'
import { defaultUntil, draft } from './draft'

function form(fields: Record<string, string>): FormData {
  const data = new FormData()
  for (const [name, value] of Object.entries(fields)) {
    data.set(name, value)
  }
  return data
}

test('DraftReadsTrimmedFields', () => {
  expect(draft(form({ title: ' Travaux ', text: 'Fermé', from: '2026-12-01', until: '2026-12-20' }), '2026-12-12')).toEqual({
    kind: 'valid',
    title: 'Travaux',
    text: 'Fermé',
    from: '2026-12-01',
    until: '2026-12-20',
  })
})

test.each([
  [{ title: '', text: 'x', from: '2026-12-12', until: '2026-12-20' }, 'Titre manquant'],
  [{ title: 'x'.repeat(81), text: 'x', from: '2026-12-12', until: '2026-12-20' }, 'Titre trop long'],
  [{ title: 'x', text: ' ', from: '2026-12-12', until: '2026-12-20' }, 'Texte manquant'],
  [{ title: 'x', text: 'x'.repeat(2001), from: '2026-12-12', until: '2026-12-20' }, 'Texte trop long'],
  [{ title: 'x', text: 'x', from: '2026-12-32', until: '2026-12-20' }, 'Début invalide'],
  [{ title: 'x', text: 'x', until: '2026-12-20' }, 'Début invalide'],
  [{ title: 'x', text: 'x', from: '2026-12-12', until: '2026-13-40' }, 'Fin invalide'],
  [{ title: 'x', text: 'x', from: '2026-12-12', until: '2026-12-11' }, 'Fin avant début'],
  [{ title: 'x', text: 'x', from: '2026-12-01', until: '2026-12-11' }, 'Fin passée'],
])('DraftNamesTheProblem %#', (fields, problem) => {
  expect(draft(form(fields), '2026-12-12')).toEqual({ kind: 'invalid', problem })
})

test('DefaultUntilAddsFourteenDays', () => {
  expect(defaultUntil('2026-12-25')).toBe('2027-01-08')
})
