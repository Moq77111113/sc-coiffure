import type { News } from './news'

export type Phase = 'upcoming' | 'online' | 'ended'

export function phase(news: News, today: string): Phase {
  if (today < news.from) {
    return 'upcoming'
  }
  if (today > news.until) {
    return 'ended'
  }
  return 'online'
}
