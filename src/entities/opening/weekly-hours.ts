import hours from './hours.json'
import { slotOn, weekdays, type Weekday } from './hours'
import { hour } from './status-label'

const abbreviations: Record<Weekday, string> = {
  sunday: 'Dim',
  monday: 'Lun',
  tuesday: 'Mar',
  wednesday: 'Mer',
  thursday: 'Jeu',
  friday: 'Ven',
  saturday: 'Sam',
}

export function weeklyHours(): string {
  return runs().map(runText).join(' · ')
}

type Run = { first: Weekday; last: Weekday; text: string }

function runs(): Run[] {
  const found: Run[] = []
  for (const weekday of [...weekdays.slice(1), 'sunday' as const]) {
    const slot = slotOn(weekday)
    if (!slot) {
      continue
    }
    const text = `${hour(slot.opens)}–${hour(slot.closes)}`
    const previous = found.at(-1)
    if (previous && previous.text === text && isNext(previous.last, weekday)) {
      previous.last = weekday
    } else {
      found.push({ first: weekday, last: weekday, text })
    }
  }
  return found
}

function isNext(previous: Weekday, weekday: Weekday): boolean {
  const order = Object.keys(hours)
  return order.indexOf(weekday) === order.indexOf(previous) + 1
}

function runText(run: Run): string {
  const days =
    run.first === run.last
      ? abbreviations[run.first]
      : `${abbreviations[run.first]}–${abbreviations[run.last]}`
  return `${days} ${run.text}`
}
