import { stepPosition } from './step-position'

export function scrollStep(articles: HTMLElement[]): number {
  const centres = articles.map((article) => {
    const box = article.getBoundingClientRect()
    return box.top + box.height / 2
  })
  return stepPosition(centres, innerHeight / 2)
}
