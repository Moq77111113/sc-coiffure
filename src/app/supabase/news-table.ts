import type { SupabaseClient } from '@supabase/supabase-js'
import type { News } from '~/entities/news/news'

export type Feed = { kind: 'news'; news: News[] } | { kind: 'outage' }

export type Outcome = { kind: 'ok' } | { kind: 'error'; message: string }

const readDeadline = 2_000

type Row = { slug: string; title: string; text: string; published: string; banner_until: string }

export async function readNews(client: SupabaseClient): Promise<Feed> {
  const { data, error } = await client
    .from('news')
    .select('slug, title, text, published, banner_until')
    .order('published', { ascending: false })
    .abortSignal(AbortSignal.timeout(readDeadline))
    .returns<Row[]>()
  if (error || !data) {
    return { kind: 'outage' }
  }
  return { kind: 'news', news: data.map(news) }
}

export async function saveNews(client: SupabaseClient, news: News): Promise<Outcome> {
  const { error } = await client.from('news').upsert(row(news))
  return outcome(error)
}

export async function deleteNews(client: SupabaseClient, slug: string): Promise<Outcome> {
  const { error } = await client.from('news').delete().eq('slug', slug)
  return outcome(error)
}

function news({ banner_until, ...rest }: Row): News {
  return { ...rest, bannerUntil: banner_until }
}

function row({ bannerUntil, ...rest }: News): Row {
  return { ...rest, banner_until: bannerUntil }
}

function outcome(error: { message: string } | null): Outcome {
  if (error) {
    return { kind: 'error', message: error.message }
  }
  return { kind: 'ok' }
}
