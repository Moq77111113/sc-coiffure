import { expect, test } from 'vitest'
import { phase } from './phase'

const news = { slug: 'a', title: 'A', text: 'A', from: '2026-12-15', until: '2026-12-20' }

test.each([
  ['2026-12-14', 'upcoming'],
  ['2026-12-15', 'online'],
  ['2026-12-20', 'online'],
  ['2026-12-21', 'ended'],
])('PhaseFollowsThePeriod %s', (today, expected) => {
  expect(phase(news, today)).toBe(expected)
})
