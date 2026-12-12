export function bookingKey(): string {
  const key = String(import.meta.env.PUBLIC_PLANITY_KEY ?? '')
  if (!key && import.meta.env.PROD) {
    throw new Error('missing PUBLIC_PLANITY_KEY')
  }
  return key
}
