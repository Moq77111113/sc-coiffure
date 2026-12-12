const longest = 60

const fallback = 'actu'

export function slug(title: string, taken: string[]): string {
  const base = words(title)
  let candidate = base
  for (let count = 2; taken.includes(candidate); count++) {
    candidate = `${base}-${count}`
  }
  return candidate
}

function words(title: string): string {
  const plain = title
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  if (plain.length === 0) {
    return fallback
  }
  return shortened(plain)
}

function shortened(plain: string): string {
  if (plain.length <= longest) {
    return plain
  }
  const cut = plain.slice(0, longest)
  const lastBreak = cut.lastIndexOf('-')
  if (lastBreak <= 0) {
    return cut
  }
  return cut.slice(0, lastBreak)
}
