import { salon } from '~/entities/salon/salon'
import type { News } from './news'

export function newsPosting(news: News, site: URL) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: news.title,
    datePublished: news.published,
    url: new URL(`/actus/${news.slug}`, site).href,
    publisher: { '@type': 'HairSalon', name: salon().name, url: site.href },
  }
}
