const longestTitle = 80

const longestText = 2000

const shownDays = 14

export type Draft =
  | { kind: 'valid'; title: string; text: string; from: string; until: string }
  | { kind: 'invalid'; problem: string }

export function draft(form: FormData, today: string): Draft {
  const title = field(form, 'title')
  const text = field(form, 'text')
  const from = field(form, 'from')
  const until = field(form, 'until')
  if (title.length === 0) {
    return invalid('Titre manquant')
  }
  if (title.length > longestTitle) {
    return invalid('Titre trop long')
  }
  if (text.length === 0) {
    return invalid('Texte manquant')
  }
  if (text.length > longestText) {
    return invalid('Texte trop long')
  }
  if (!isDate(from)) {
    return invalid('Début invalide')
  }
  if (!isDate(until)) {
    return invalid('Fin invalide')
  }
  if (until < from) {
    return invalid('Fin avant début')
  }
  if (until < today) {
    return invalid('Fin passée')
  }
  return { kind: 'valid', title, text, from, until }
}

export function defaultUntil(today: string): string {
  const day = new Date(`${today}T00:00:00Z`)
  day.setUTCDate(day.getUTCDate() + shownDays)
  return day.toISOString().slice(0, 10)
}

function field(form: FormData, name: string): string {
  return String(form.get(name) ?? '').trim()
}

function isDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }
  const day = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(day.getTime())) {
    return false
  }
  return day.toISOString().startsWith(value)
}

function invalid(problem: string): Draft {
  return { kind: 'invalid', problem }
}
