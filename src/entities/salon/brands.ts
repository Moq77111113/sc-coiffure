import data from './brands.json'

export type Brand = { name: string; line: string; topic: string }

export function brands(): Brand[] {
  return data
}
