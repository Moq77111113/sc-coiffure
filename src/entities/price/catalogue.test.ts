import { expect, test } from 'vitest'
import { treatments, startingAmount } from './catalogue'

test('CatalogueListsFiveTreatments', () => expect(treatments()).toHaveLength(5))

test('StartingAmountIsTheShortHairPrice', () =>
  expect(startingAmount(treatments()[1]!)).toBe(3200))
