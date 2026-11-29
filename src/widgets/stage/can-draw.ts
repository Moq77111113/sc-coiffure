type Entry = Pick<IntersectionObserverEntry, 'isIntersecting'>

type Page = Pick<Document, 'hidden'>

export function canDraw(entries: Entry[], page: Page): boolean {
  if (page.hidden) {
    return false
  }
  return entries.at(-1)?.isIntersecting ?? false
}
