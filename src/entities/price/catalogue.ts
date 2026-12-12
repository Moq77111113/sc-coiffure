import prices from './prices.json'

export type Length = 'short' | 'medium' | 'long'

export type Treatment = { name: string; amounts: Record<Length, number> }

const labels: Record<Length, string> = {
  short: 'Courts',
  medium: 'Mi-longs',
  long: 'Longs',
}

export function treatments(): Treatment[] {
  return prices
}

export function startingAmount(treatment: Treatment): number {
  return Math.min(...Object.values(treatment.amounts))
}

export function highestAmount(treatment: Treatment): number {
  return Math.max(...Object.values(treatment.amounts))
}

export function lengthLabel(length: Length): string {
  return labels[length]
}
