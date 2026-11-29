import { expect, test } from 'vitest'
import { stepPosition } from './step-position'

test('StepPositionHoldsOnArticle', () => expect(stepPosition([0, 800, 1600], 820)).toBe(1))

test('StepPositionClampsBeforeFirst', () => expect(stepPosition([500, 1300], 100)).toBe(0))

test('StepPositionClampsAfterLast', () => expect(stepPosition([0, 800], 5000)).toBe(1))

test('StepPositionHoldsUntilQuarterOfTheWay', () => expect(stepPosition([0, 800], 200)).toBe(0))

test('StepPositionHoldsFromThreeQuartersOfTheWay', () => expect(stepPosition([0, 800], 600)).toBe(1))

test('StepPositionIsHalfwayAtMidpoint', () => expect(stepPosition([0, 800], 400)).toBeCloseTo(0.5))

test('StepPositionFollowsUnevenArticles', () => expect(stepPosition([0, 400, 1600], 1000)).toBeCloseTo(1.5))

test('StepPositionOfOneArticleIsZero', () => expect(stepPosition([300], 900)).toBe(0))

test('StepPositionIgnoresArticlesAtTheSameCentre', () => expect(stepPosition([500, 500], 500)).toBe(0))

test('StepPositionSkipsDuplicateCentre', () => expect(stepPosition([0, 0, 800], 700)).toBe(2))
