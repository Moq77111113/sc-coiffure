import type { Weekday } from '../opening/hours'
import { openingRuns } from '../opening/opening-runs'
import { highestAmount, startingAmount, treatments, type Treatment } from '../price/catalogue'
import { euros } from '../price/euros'
import { brands } from './brands'
import { itinerary } from './itinerary'
import { salon } from './salon'
import { shareImage } from './share-image'

const dayNames: Record<Weekday, string> = {
  sunday: 'Sunday',
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
}

export function hairSalonSchema(site: URL) {
  const { name, address, geo, email, phoneLink, links, towns } = salon()
  return {
    '@context': 'https://schema.org',
    '@type': 'HairSalon',
    name,
    url: site.href,
    image: shareImage(site).url,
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
    hasMap: itinerary(),
    areaServed: towns.map((town) => ({ '@type': 'City', name: town })),
    openingHoursSpecification: openingHours(),
    priceRange: priceRange(),
    currenciesAccepted: 'EUR',
    hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Prestations', itemListElement: treatments().map(offer) },
    knowsAbout: brands().map((brand) => brand.topic),
    sameAs: Object.values(links).filter((link) => link.startsWith('http')),
  }
}

function openingHours() {
  return openingRuns().map(({ days, opens, closes }) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: days.map((day) => dayNames[day]),
    opens,
    closes,
  }))
}

function priceRange(): string {
  const lowest = Math.min(...treatments().map(startingAmount))
  const highest = Math.max(...treatments().map(highestAmount))
  return `${euros(lowest)} – ${euros(highest)}`
}

function offer(treatment: Treatment) {
  return {
    '@type': 'Offer',
    itemOffered: { '@type': 'Service', name: treatment.name },
    priceSpecification: {
      '@type': 'PriceSpecification',
      minPrice: inEuros(startingAmount(treatment)),
      maxPrice: inEuros(highestAmount(treatment)),
      priceCurrency: 'EUR',
    },
  }
}

function inEuros(cents: number): number {
  return cents / 100
}
