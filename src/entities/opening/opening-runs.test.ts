import { expect, test } from 'vitest'
import { openingRuns } from './opening-runs'

test('RunsGroupConsecutiveDaysWithSameHours', () =>
  expect(openingRuns()).toEqual([
    { days: ['tuesday', 'wednesday', 'thursday', 'friday'], opens: '09:00', closes: '18:00' },
    { days: ['saturday'], opens: '09:00', closes: '17:00' },
  ]))
