import type { Weekday } from './hours'
import { openingRuns, type OpeningRun } from './opening-runs'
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

const joiner = '\u2060'

export function weeklyHours(): string {
  return openingRuns().map(runText).join('\u00a0· ')
}

function runText(run: OpeningRun): string {
  return `${dayRange(run.days)}\u00a0${hour(run.opens)}–${joiner}${hour(run.closes)}`
}

function dayRange(days: Weekday[]): string {
  const first = days[0]!
  const last = days[days.length - 1]!
  if (first === last) {
    return abbreviations[first]
  }
  return `${abbreviations[first]}–${joiner}${abbreviations[last]}`
}
