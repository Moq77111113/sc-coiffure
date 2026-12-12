import { paragraphs } from './paragraphs'

const searchSnippet = 155

export function summary(text: string): string {
  const first = (paragraphs(text)[0] ?? '').replace(/\s+/g, ' ')
  if (first.length <= searchSnippet) {
    return first
  }
  const cut = first.slice(0, searchSnippet - 1)
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`
}
