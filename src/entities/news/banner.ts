import type { News } from './news'

export function banner(news: News[], today: string): News | undefined {
  return news
    .filter((item) => item.bannerUntil >= today)
    .toSorted((left, right) => Date.parse(right.published) - Date.parse(left.published))[0]
}
