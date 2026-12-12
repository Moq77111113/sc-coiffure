import type { APIRoute } from 'astro'
import { cacheNews } from '~/app/cache/news-cache'
import { siteUrl } from '~/app/site/site-url'
import { readNews } from '~/app/supabase/news-table'
import { publicClient } from '~/app/supabase/public-client'
import { currentNews } from '~/entities/news/current-news'
import type { News } from '~/entities/news/news'
import { parisDate } from '~/entities/news/paris-date'

export const prerender = false

export const GET: APIRoute = async ({ cache, site }) => {
  const feed = await readNews(publicClient())
  cacheNews(cache, feed, new Date())
  if (feed.kind === 'outage') {
    return new Response(null, { status: 503 })
  }
  const base = siteUrl(site)
  const urls = currentNews(feed.news, parisDate(new Date())).map((news) => entry(news, base))
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } })
}

function entry(news: News, base: URL): string {
  return `<url><loc>${new URL(`/actus/${news.slug}`, base).href}</loc><lastmod>${news.from}</lastmod></url>`
}
