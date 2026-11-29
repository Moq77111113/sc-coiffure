const format = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })

export function euros(cents: number): string {
  return withoutZeroCents(noBreakSpace(format.format(cents / 100)))
}

function noBreakSpace(text: string): string {
  return text.replace(/ /g, ' ')
}

function withoutZeroCents(text: string): string {
  return text.replace(',00', '')
}
