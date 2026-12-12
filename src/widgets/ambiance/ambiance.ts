import { ambianceAt, isDark, type Ambiance } from '~/entities/ambiance/ambiance'
import { moment } from '~/entities/ambiance/moment'
import type { Theme } from '~/entities/ambiance/night-hours'

const minute = 60_000

function follow(): void {
  show()
  setInterval(show, minute)
}

function show(): void {
  const ambiance = ambianceAt(moment())
  const root = document.documentElement
  const name = theme(ambiance)
  root.dataset['ambiance'] = name
  root.style.setProperty('--golden', String(ambiance.golden))
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  meta?.setAttribute('content', meta.dataset[name] ?? meta.content)
  document.dispatchEvent(new CustomEvent('ambiance', { detail: ambiance }))
}

function theme(ambiance: Ambiance): Theme {
  if (isDark(ambiance)) {
    return 'night'
  }
  return 'day'
}

follow()
