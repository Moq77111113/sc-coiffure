import { expect, test } from 'vitest'
import { services, startingAmount } from './catalogue'

test('CatalogueListsFiveServices', () => expect(services()).toHaveLength(5))

test('StartingAmountIsTheShortHairPrice', () =>
  expect(startingAmount(services()[1]!)).toBe(3200))
