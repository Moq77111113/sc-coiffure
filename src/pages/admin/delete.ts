import type { APIRoute } from 'astro'
import { staff } from '~/app/admin/staff'
import { invalidateNews } from '~/app/cache/news-cache'
import { deleteNews } from '~/app/supabase/news-table'

export const prerender = false

export const POST: APIRoute = async (context) => {
  const person = await staff(context)
  if (person.kind === 'visitor') {
    return context.redirect('/admin')
  }
  const slug = String((await context.request.formData()).get('slug') ?? '')
  const outcome = await deleteNews(person.client, slug)
  if (outcome.kind === 'error') {
    return new Response('Suppression impossible', { status: 500 })
  }
  await invalidateNews(context.cache)
  return context.redirect('/admin', 303)
}
