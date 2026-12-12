import { expect, test } from 'vitest'
import { hairSalonSchema } from './hair-salon-schema'

const schema = hairSalonSchema(new URL('https://sccoiffure83.fr'))

test('SchemaIsHairSalon', () => expect(schema['@type']).toBe('HairSalon'))

test('SchemaCarriesPhoneAndAddress', () => {
  expect(schema.telephone).toBe('+33988048576')
  expect(schema.address).toMatchObject({ streetAddress: '5 Av. Garibaldi', postalCode: '83500' })
})

test('SchemaOpeningHoursFollowHoursFile', () =>
  expect(schema.openingHoursSpecification).toEqual([
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '09:00',
      closes: '18:00',
    },
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Saturday'],
      opens: '09:00',
      closes: '17:00',
    },
  ]))

test('SchemaNeverClaimsWalkIns', () =>
  expect(JSON.stringify(schema).toLowerCase()).not.toContain('sans rendez-vous'))

test('SchemaPriceRangeFollowsCatalogue', () =>
  expect(schema.priceRange).toBe('19 € – 82 €'))

test('SchemaSameAsListsPlanity', () =>
  expect(schema.sameAs).toEqual([
    'https://www.planity.com/sc-coiffure-83500-la-seyne-sur-mer',
    'https://www.instagram.com/sccoiffure83/',
    'https://www.facebook.com/profile.php?id=61554010650523',
  ]))

test('SchemaListsTreatmentOffers', () => {
  expect(schema.hasOfferCatalog).toMatchObject({ '@type': 'OfferCatalog', name: 'Prestations' })
  expect(schema.hasOfferCatalog.itemListElement).toHaveLength(5)
})

test('SchemaOfferPricesFollowCatalogue', () =>
  expect(schema.hasOfferCatalog.itemListElement[0]).toEqual({
    '@type': 'Offer',
    itemOffered: { '@type': 'Service', name: 'Shampooing brushing' },
    priceSpecification: { '@type': 'PriceSpecification', minPrice: 19, maxPrice: 31, priceCurrency: 'EUR' },
  }))

test('SchemaServesNeighbourTowns', () =>
  expect(schema.areaServed).toEqual(
    ['La Seyne-sur-Mer', 'Six-Fours-les-Plages', 'Sanary-sur-Mer', 'Toulon', 'Saint-Mandrier-sur-Mer'].map((name) => ({
      '@type': 'City',
      name,
    })),
  ))

test('SchemaKnowsBrands', () =>
  expect(schema.knowsAbout).toEqual([
    'Coloration L’Oréal Professionnel INOA',
    'Soins brillance Color Wow',
    'Lisseurs et brushing ghd',
  ]))

test('SchemaLinksMapImageAndCurrency', () => {
  expect(schema.hasMap).toBe('https://www.google.com/maps/dir/?api=1&destination=43.100062,5.882509')
  expect(schema.image).toBe('https://sccoiffure83.fr/og.jpg')
  expect(schema.currenciesAccepted).toBe('EUR')
})
