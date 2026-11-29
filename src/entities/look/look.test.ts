import { expect, test } from 'vitest'
import { blendLooks, looks, type Look } from './look'

const [coupe, couleur] = looks() as [Look, Look]

test('LooksFollowServiceOrder', () =>
  expect(looks().map((look) => look.step)).toEqual([
    'coupe',
    'couleur',
    'balayage',
    'brillance',
    'ongles',
    'esthetique',
  ]))

test('CoupeGlossIsOnePointSeven', () => expect(coupe.gloss).toBe(1.7))

test('BlendAtZeroIsTheFirstLook', () => {
  const blend = blendLooks(coupe, couleur, 0)
  expect(blend.shape).toEqual(coupe.shape)
  expect(blend.tone).toEqual(coupe.tone)
  expect(blend.gloss).toBe(coupe.gloss)
})

test('BlendHalfwayAveragesShape', () =>
  expect(blendLooks(coupe, couleur, 0.5).shape.turns).toBeCloseTo((coupe.shape.turns + couleur.shape.turns) / 2))

test('BlendClampsAmount', () =>
  expect(blendLooks(coupe, couleur, 1.7)).toEqual(blendLooks(coupe, couleur, 1)))

test('BlendClampsNegativeAmount', () =>
  expect(blendLooks(coupe, couleur, -2)).toEqual(blendLooks(coupe, couleur, 0)))

test('BlendConvertsColoursToLinearFloats', () => {
  const blend = blendLooks(coupe, couleur, 0)
  expect(blend.hair.root[0]).toBeCloseTo(0.00804, 4)
  expect(blend.hair.root[1]).toBeCloseTo(0.00368, 4)
  expect(blend.hair.root[2]).toBeCloseTo(0.00212, 4)
})

test('BlendMixesColoursLinearly', () => {
  const start = blendLooks(coupe, couleur, 0).hair.tip
  const end = blendLooks(coupe, couleur, 1).hair.tip
  const middle = blendLooks(coupe, couleur, 0.5).hair.tip
  expect(middle[0]).toBeCloseTo((start[0] + end[0]) / 2)
})

test('EveryLookHasFrenchAlt', () => {
  expect(coupe.alt).toBe('Mèche brun expresso, grande boucle')
  for (const look of looks()) {
    expect(look.alt.length).toBeGreaterThan(10)
  }
})
