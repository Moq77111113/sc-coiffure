import { expect, test } from 'vitest'
import { ambianceAt, isDark } from './ambiance'
import { nightHours, themeAt } from './night-hours'

const year = 2026
const hours = nightHours(year)

function themeFromTheSun(at: Date): string {
  if (isDark(ambianceAt(at))) {
    return 'night'
  }
  return 'day'
}

test('NightHoursCoverEveryDayOfALeapYear', () => {
  expect(hours).toHaveLength(366)
  hours.forEach(([morning, evening]) => {
    expect(morning).toBeGreaterThan(0)
    expect(evening).toBeGreaterThan(morning)
    expect(evening).toBeLessThan(1440)
  })
})

test('ThemeAtAgreesWithTheSunAllYear', () => {
  for (let day = 0; day < 365; day += 5) {
    for (let minute = 0; minute < 1440; minute += 7) {
      const at = new Date(Date.UTC(year, 0, 1 + day, 0, minute))
      expect(themeAt(hours, at), at.toISOString()).toBe(themeFromTheSun(at))
    }
  }
})

test('ThemeAtNeedsNothingOutsideItself', () => {
  const inlined = new Function('hours', 'at', `return (${themeAt.toString()})(hours, at)`)
  const evening = new Date(Date.UTC(year, 10, 29, 19, 30))
  expect(inlined(hours, evening)).toBe('night')
})
