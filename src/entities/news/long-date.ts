const calendar = new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'Europe/Paris',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

export function longDate(at: string): string {
  return calendar.format(new Date(at))
}
