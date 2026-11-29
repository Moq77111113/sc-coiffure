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
