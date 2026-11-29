import type { Craft } from './salon'

const labels: Record<Craft, string> = {
  coiffure: 'Coiffure',
  ongles: 'Ongles',
  esthetique: 'Esthétique',
}

export function craftLabel(craft: Craft): string {
  return labels[craft]
}
