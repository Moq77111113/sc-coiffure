const format = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })

export function euros(cents: number): string {
  return withoutZeroCents(useNoBreakSpace(format.format(cents / 100)))
}

function useNoBreakSpace(text: string): string {
  return text.replace(/\u202f/g, '\u00a0')
}

function withoutZeroCents(text: string): string {
  return text.replace(',00', '')
}
