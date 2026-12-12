const hour = /^(\d{1,2}):(\d{2})$/

export function forcedMoment(search: string, now: Date): Date {
  const digits = new URLSearchParams(search).get('heure')?.match(hour)
  if (!digits) {
    return now
  }
  const hours = Number(digits[1])
  const minutes = Number(digits[2])
  if (hours > 23 || minutes > 59) {
    return now
  }
  const paris = parisClock(now)
  const guess = parisMoment(paris, hours, minutes, paris.offset)
  return parisMoment(paris, hours, minutes, parisClock(guess).offset)
}

type ParisClock = { year: number; month: number; day: number; offset: number }

function parisMoment(paris: ParisClock, hours: number, minutes: number, offset: number): Date {
  return new Date(Date.UTC(paris.year, paris.month - 1, paris.day, hours - offset, minutes))
}

function parisClock(now: Date): ParisClock {
  const parts = new Intl.DateTimeFormat('en', { timeZone: 'Europe/Paris', timeZoneName: 'shortOffset' }).formatToParts(now)
  const part = (type: string): string => parts.find((candidate) => candidate.type === type)?.value ?? ''
  return {
    year: Number(part('year')),
    month: Number(part('month')),
    day: Number(part('day')),
    offset: Number(part('timeZoneName').replace('GMT', '')),
  }
}
