import { expect, test } from 'vitest'
import { clearZone } from './clear-zone'

const screen = { left: 0, top: 100, right: 1440, bottom: 800 }

test('ClearZoneSitsBesideTextColumn', () => {
  const text = { left: 80, top: 300, right: 620, bottom: 560 }
  expect(clearZone(screen, text)).toEqual({ left: 620, top: 100, right: 1440, bottom: 800 })
})

test('ClearZoneSitsAboveFullWidthText', () => {
  const phone = { left: 0, top: 100, right: 390, bottom: 740 }
  const text = { left: 20, top: 560, right: 370, bottom: 740 }
  expect(clearZone(phone, text)).toEqual({ left: 0, top: 100, right: 390, bottom: 560 })
})
