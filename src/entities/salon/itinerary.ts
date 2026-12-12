import { salon } from './salon'

export function itinerary(): string {
  const { lat, lon } = salon().geo
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`
}
