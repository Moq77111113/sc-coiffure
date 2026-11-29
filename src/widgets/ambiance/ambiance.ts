import { ambianceAt, type Ambiance } from '~/entities/ambiance/ambiance'
import { moment } from '~/entities/ambiance/moment'

const minute = 60_000

function follow(): void {
  show()
  setInterval(show, minute)
}

function show(): void {
  const ambiance = ambianceAt(moment())
  document.documentElement.dataset['ambiance'] = theme(ambiance)
  document.dispatchEvent(new CustomEvent('ambiance', { detail: ambiance }))
}

function theme(ambiance: Ambiance): 'night' | 'day' {
  if (ambiance.night > 0.5) {
    return 'night'
  }
  return 'day'
}

follow()
