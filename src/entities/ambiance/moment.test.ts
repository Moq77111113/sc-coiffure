import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { moment } from './moment'

const now = new Date('2026-11-29T10:00:00Z')

beforeEach(() => {
  vi.useFakeTimers({ now })
  vi.stubGlobal('location', { search: '?heure=20:30' })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

test('MomentFollowsForcedHourInDev', () => {
  vi.stubEnv('DEV', true)
  expect(moment().toISOString()).toBe('2026-11-29T19:30:00.000Z')
})

test('MomentIgnoresForcedHourOutsideDev', () => {
  vi.stubEnv('DEV', false)
  expect(moment()).toEqual(now)
})
