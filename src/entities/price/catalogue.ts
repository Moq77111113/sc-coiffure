import prices from './prices.json'

export type Length = 'short' | 'medium' | 'long'

export type Service = { name: string; amounts: Record<Length, number> }

const labels: Record<Length, string> = {
  short: 'Courts',
  medium: 'Mi-longs',
  long: 'Longs',
}

export function services(): Service[] {
  return prices
}

export function startingAmount(service: Service): number {
  return Math.min(...Object.values(service.amounts))
}

export function lengthLabel(length: Length): string {
  return labels[length]
}
