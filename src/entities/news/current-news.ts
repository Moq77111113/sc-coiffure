import type { News } from './news'
import { phase } from './phase'

export function currentNews(news: News[], today: string): News[] {
  return news.filter((item) => phase(item, today) === 'online')
}
