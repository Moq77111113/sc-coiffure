const hour = /^(\d{1,2}):(\d{2})$/

export function forcedMoment(search: string, now: Date): Date {
  const wanted = new URLSearchParams(search).get('heure')?.match(hour)
  if (!wanted) {
    return now
  }
  const hours = Number(wanted[1])
  const minutes = Number(wanted[2])
  if (hours > 23 || minutes > 59) {
    return now
  }
  const paris = parisClock(now)
  return new Date(Date.UTC(paris.year, paris.month - 1, paris.day, hours - paris.offset, minutes))
}

function parisClock(now: Date): { year: number; month: number; day: number; offset: number } {
  const parts = new Intl.DateTimeFormat('en', { timeZone: 'Europe/Paris', timeZoneName: 'shortOffset' }).formatToParts(now)
  const part = (type: string): string => parts.find((candidate) => candidate.type === type)?.value ?? ''
  return {
    year: Number(part('year')),
    month: Number(part('month')),
    day: Number(part('day')),
    offset: Number(part('timeZoneName').replace('GMT', '')),
  }
}
