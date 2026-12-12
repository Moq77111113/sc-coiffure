import { expect, test } from 'vitest'
import { slug } from './slug'

test('SlugDropsAccentsAndSymbols', () => {
  expect(slug('Fermé pour travaux du 5 au 17 janvier', [])).toBe('ferme-pour-travaux-du-5-au-17-janvier')
  expect(slug('Été ☀️ !!!', [])).toBe('ete')
})

test('SlugFallsBackWhenNothingRemains', () => {
  expect(slug('!!!', [])).toBe('actu')
})

test('SlugCountsUpOnCollision', () => {
  expect(slug('Été', ['ete', 'ete-2'])).toBe('ete-3')
})

test('SlugStaysUnderSixtyCharacters', () => {
  expect(slug('a'.repeat(100), []).length).toBeLessThanOrEqual(60)
  expect(slug(`${'mot '.repeat(20)}fin`, [])).toMatch(/^[a-z-]+[a-z]$/)
})
