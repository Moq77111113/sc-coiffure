import { expect, test } from 'vitest'
import { openingStatus } from './status'
import { statusLabel } from './status-label'

test.each([
  ['2026-12-01T09:00:00Z', 'Ouvert\u00a0· ferme à 18h'],
  ['2026-12-01T06:30:00Z', "Fermé\u00a0· ouvre aujourd'hui 9h"],
  ['2026-11-30T10:00:00Z', 'Fermé\u00a0· ouvre demain 9h'],
  ['2026-11-29T10:00:00Z', 'Fermé\u00a0· ouvre mardi 9h'],
  ['2026-12-05T16:30:00Z', 'Fermé\u00a0· ouvre mardi 9h'],
  ['2026-06-02T15:30:00Z', 'Ouvert\u00a0· ferme à 18h'],
  ['2026-05-14T08:00:00Z', 'Fermé\u00a0· ouvre demain 9h'],
  ['2026-12-25T09:00:00Z', 'Fermé\u00a0· ouvre demain 9h'],
  ['2026-03-29T07:30:00Z', 'Fermé\u00a0· ouvre mardi 9h'],
  ['2026-10-27T07:30:00Z', "Fermé\u00a0· ouvre aujourd'hui 9h"],
  ['2026-03-31T16:30:00Z', 'Fermé\u00a0· ouvre demain 9h'],
])('StatusAt %s', (instant, label) =>
  expect(statusLabel(openingStatus(new Date(instant)))).toBe(label))

test.each([
  ['09:30', 'Fermé\u00a0· ouvre demain 9h30'],
  ['09:00', 'Fermé\u00a0· ouvre demain 9h'],
])('LabelHourFormat %s', (opensAt, label) =>
  expect(statusLabel({ kind: 'closed', opensAt, opensIn: 1, opensOn: 'tuesday' })).toBe(label))
