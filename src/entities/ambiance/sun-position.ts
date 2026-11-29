export type Place = { lat: number; lon: number }

/** Degrees: elevation above the horizon, azimuth clockwise from north. */
export type Sun = { elevation: number; azimuth: number }

const radians = Math.PI / 180

/** NOAA solar position approximation. */
export function sunPosition(at: Date, place: Place): Sun {
  const g = fractionalYear(at)
  const solarMinutes = minutesOfDay(at) + equationOfTime(g) + 4 * place.lon
  const hourAngle = (solarMinutes / 4 - 180) * radians
  const lat = place.lat * radians
  const decl = declination(g)
  const cosZenith = Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(hourAngle)
  const azimuth = Math.atan2(Math.sin(hourAngle), Math.cos(hourAngle) * Math.sin(lat) - Math.tan(decl) * Math.cos(lat))
  return {
    elevation: 90 - Math.acos(Math.min(1, Math.max(-1, cosZenith))) / radians,
    azimuth: 180 + azimuth / radians,
  }
}

function fractionalYear(at: Date): number {
  const day = Math.floor((at.getTime() - Date.UTC(at.getUTCFullYear(), 0, 0)) / 86_400_000)
  const hours = at.getUTCHours() + at.getUTCMinutes() / 60
  return ((2 * Math.PI) / 365) * (day - 1 + (hours - 12) / 24)
}

function minutesOfDay(at: Date): number {
  return at.getUTCHours() * 60 + at.getUTCMinutes()
}

function equationOfTime(g: number): number {
  return 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g))
}

function declination(g: number): number {
  return (
    0.006918 -
    0.399912 * Math.cos(g) +
    0.070257 * Math.sin(g) -
    0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) -
    0.002697 * Math.cos(3 * g) +
    0.00148 * Math.sin(3 * g)
  )
}
