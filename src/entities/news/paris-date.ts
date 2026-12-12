const calendar = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' })

const offsetClock = new Intl.DateTimeFormat('en', { timeZone: 'Europe/Paris', timeZoneName: 'longOffset' })

export function parisDate(at: Date): string {
  return calendar.format(at)
}

export function secondsToMidnight(at: Date): number {
  const [year, month, day] = parisDate(at).split('-').map(Number) as [number, number, number]
  const midnight = Date.UTC(year, month - 1, day + 1)
  const guess = midnight - parisOffset(at)
  const instant = midnight - parisOffset(new Date(guess))
  return Math.round((instant - at.getTime()) / 1000)
}

function parisOffset(at: Date): number {
  const name = offsetClock.formatToParts(at).find((part) => part.type === 'timeZoneName')?.value ?? ''
  const [, sign, hours, minutes] = name.match(/GMT([+-])(\d{2}):(\d{2})/) ?? []
  if (!sign) {
    return 0
  }
  const millis = (Number(hours) * 60 + Number(minutes)) * 60_000
  if (sign === '-') {
    return -millis
  }
  return millis
}
