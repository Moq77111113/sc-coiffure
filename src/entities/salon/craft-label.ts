import type { Craft } from './salon'

const labels: Record<Craft, string> = {
  coiffure: 'Coiffure',
  ongles: 'Prothésiste ongulaire',
  esthetique: 'Esthéticienne',
}

export function craftLabel(craft: Craft): string {
  return labels[craft]
}
