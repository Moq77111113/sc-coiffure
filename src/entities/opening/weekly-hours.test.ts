import { expect, test } from 'vitest'
import { weeklyHours } from './weekly-hours'

test('WeeklyHoursText', () => expect(weeklyHours()).toBe('Mar–Ven 9h–18h · Sam 9h–17h'))
