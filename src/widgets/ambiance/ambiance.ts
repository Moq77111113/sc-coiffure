import { ambianceAt } from '~/entities/ambiance/ambiance'
import { moment } from '~/entities/ambiance/moment'

const minute = 60_000

function follow(): void {
  show()
  setInterval(show, minute)
}

function show(): void {
  const ambiance = ambianceAt(moment())
  document.documentElement.dataset['ambiance'] = ambiance.night > 0.5 ? 'night' : 'day'
  document.dispatchEvent(new CustomEvent('ambiance', { detail: ambiance }))
}

follow()
