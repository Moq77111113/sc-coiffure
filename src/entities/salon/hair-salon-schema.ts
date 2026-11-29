import type { Weekday } from '../opening/hours'
import { openingRuns } from '../opening/opening-runs'
import { treatments } from '../price/catalogue'
import { euros } from '../price/euros'
import { salon } from './salon'

const dayNames: Record<Weekday, string> = {
  sunday: 'Sunday',
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
}

export function hairSalonSchema(site: URL): Record<string, unknown> {
  const { name, address, geo, email, phoneLink, links } = salon()
  return {
    '@context': 'https://schema.org',
    '@type': 'HairSalon',
    name,
    url: site.href,
    telephone: phoneLink.replace('tel:', ''),
    email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: address.street,
      postalCode: address.zip,
      addressLocality: address.city,
      addressCountry: 'FR',
    },
    geo: { '@type': 'GeoCoordinates', latitude: geo.lat, longitude: geo.lon },
    openingHoursSpecification: openingHours(),
    priceRange: priceRange(),
    sameAs: Object.values(links).filter((link) => link.startsWith('http')),
  }
}

function openingHours(): Record<string, unknown>[] {
  return openingRuns().map(({ days, opens, closes }) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: days.map((day) => dayNames[day]),
    opens,
    closes,
  }))
}

function priceRange(): string {
  const amounts = treatments().flatMap(({ amounts }) => Object.values(amounts))
  return `${euros(Math.min(...amounts))} – ${euros(Math.max(...amounts))}`
}
