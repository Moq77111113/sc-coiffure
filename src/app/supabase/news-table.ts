import type { SupabaseClient } from '@supabase/supabase-js'
import type { News } from '~/entities/news/news'

export type Feed = { kind: 'news'; news: News[] } | { kind: 'outage' }

export type Outcome = { kind: 'ok' } | { kind: 'error'; message: string }

const readDeadline = 2_000

type Row = { slug: string; title: string; text: string; from_date: string; until_date: string }

export async function readNews(client: SupabaseClient): Promise<Feed> {
  const { data, error } = await client
    .from('news')
    .select('slug, title, text, from_date, until_date')
    .order('from_date', { ascending: false })
    .order('created_at', { ascending: false })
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

function news({ from_date, until_date, ...rest }: Row): News {
  return { ...rest, from: from_date, until: until_date }
}

function row({ from, until, ...rest }: News): Row {
  return { ...rest, from_date: from, until_date: until }
}

function outcome(error: { message: string } | null): Outcome {
  if (error) {
    return { kind: 'error', message: error.message }
  }
  return { kind: 'ok' }
}
