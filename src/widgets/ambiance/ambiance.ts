import { ambianceAt } from '~/entities/ambiance/ambiance'

const minute = 60_000

function follow(): void {
  show()
  setInterval(show, minute)
}

function show(): void {
  const ambiance = ambianceAt(location.search, new Date())
  document.documentElement.dataset['ambiance'] = ambiance.night > 0.5 ? 'night' : 'day'
  document.dispatchEvent(new CustomEvent('ambiance', { detail: ambiance }))
}

follow()
