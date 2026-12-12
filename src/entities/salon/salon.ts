import data from './salon.json'

export type Craft = 'coiffure' | 'ongles' | 'esthetique'

export type Profile = { label: string; link: string }

export type Member =
  | { kind: 'employee'; name: string; craft: Craft }
  | { kind: 'independent'; name: string; craft: Craft; business: string; link: string; profiles: Profile[] }

export type Salon = {
  name: string
  address: { street: string; zip: string; city: string }
  geo: { lat: number; lon: number }
  phone: string
  phoneLink: string
  email: string
  towns: string[]
  links: { planity: string; instagram: string; facebook: string }
  team: Member[]
}

export function salon(): Salon {
  return data as Salon
}
