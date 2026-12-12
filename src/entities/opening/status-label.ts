import type { OpeningStatus, Weekday } from './status'

const names: Record<Weekday, string> = {
  sunday: 'dimanche',
  monday: 'lundi',
  tuesday: 'mardi',
  wednesday: 'mercredi',
  thursday: 'jeudi',
  friday: 'vendredi',
  saturday: 'samedi',
}

export function statusLabel(status: OpeningStatus): string {
  if (status.kind === 'open') {
    return `Ouvert\u00a0· ferme à ${hour(status.closesAt)}`
  }
  return `Fermé\u00a0· ouvre ${when(status)} ${hour(status.opensAt)}`
}

function when(status: Extract<OpeningStatus, { kind: 'closed' }>): string {
  if (status.opensIn === 0) {
    return "aujourd'hui"
  }
  if (status.opensIn === 1) {
    return 'demain'
  }
  return names[status.opensOn]
}

export function hour(time: string): string {
  const [hours, minutes] = time.split(':')
  const trimmed = String(Number(hours))
  return minutes === '00' ? `${trimmed}h` : `${trimmed}h${minutes}`
}
