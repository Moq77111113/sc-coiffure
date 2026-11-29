import { expect, test } from 'vitest'
import { publicHolidays } from './holidays'

test('HolidaysOf2026', () =>
  expect(publicHolidays(2026)).toEqual(
    expect.arrayContaining(['2026-04-06', '2026-05-14', '2026-05-25', '2026-12-25']),
  ))

test('HolidaysOf2027', () =>
  expect(publicHolidays(2027)).toEqual(
    expect.arrayContaining(['2027-03-29', '2027-05-06', '2027-05-17']),
  ))
