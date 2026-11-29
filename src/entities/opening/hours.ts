import hours from './hours.json'

export type Weekday =
  | 'sunday'
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'

export const weekdays: Weekday[] = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
]

export type Slot = { opens: string; closes: string }

export function slotOn(weekday: Weekday): Slot | undefined {
  const [opens, closes] = hours[weekday]
  if (opens === undefined || closes === undefined) {
    return undefined
  }
  return { opens, closes }
}

export const weekFromMonday: Weekday[] = [...weekdays.slice(1), 'sunday']
