import { slotOn, weekFromMonday, type Slot, type Weekday } from '../opening/hours'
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

type Run = { days: Weekday[]; slot: Slot }

function openingHours(): Record<string, unknown>[] {
  return runs().map(({ days, slot }) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: days.map((day) => dayNames[day]),
    opens: slot.opens,
    closes: slot.closes,
  }))
}

function runs(): Run[] {
  const found: Run[] = []
  for (const weekday of weekFromMonday) {
    const slot = slotOn(weekday)
    if (!slot) {
      continue
    }
    const previous = found.at(-1)
    if (previous && sameSlot(previous.slot, slot) && isNext(previous, weekday)) {
      previous.days.push(weekday)
    } else {
      found.push({ days: [weekday], slot })
    }
  }
  return found
}

function sameSlot(a: Slot, b: Slot): boolean {
  return a.opens === b.opens && a.closes === b.closes
}

function isNext(run: Run, weekday: Weekday): boolean {
  const last = run.days.at(-1)!
  return weekFromMonday.indexOf(weekday) === weekFromMonday.indexOf(last) + 1
}

function priceRange(): string {
  const amounts = treatments().flatMap(({ amounts }) => Object.values(amounts))
  return `${euros(Math.min(...amounts))} – ${euros(Math.max(...amounts))}`
}
