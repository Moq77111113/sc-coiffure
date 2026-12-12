import type { Craft } from './salon'

const labels: Record<Craft, string> = {
  coiffure: 'Coiffure',
  ongles: 'Manucure',
  esthetique: 'Beauté',
}

export function craftLabel(craft: Craft): string {
  return labels[craft]
}
