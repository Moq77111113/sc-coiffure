import { expect, test } from 'vitest'
import { highestAmount, startingAmount, treatments } from './catalogue'

test('CatalogueListsFiveTreatments', () => expect(treatments()).toHaveLength(5))

test('StartingAmountIsTheShortHairPrice', () =>
  expect(startingAmount(treatments()[1]!)).toBe(3200))

test('HighestAmountIsTheLongHairPrice', () =>
  expect(highestAmount(treatments()[1]!)).toBe(3900))
