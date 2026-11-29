import { expect, test } from 'vitest'
import { weeklyHours } from './weekly-hours'

test('WeeklyHoursKeepsEachRunOnOneLine', () =>
  expect(weeklyHours()).toBe('Mar–\u2060Ven\u00a09h–\u206018h\u00a0· Sam\u00a09h–\u206017h'))
