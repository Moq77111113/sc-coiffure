/** Supabase free plan pauses a project after 7 idle days. */
export default async (): Promise<Response> => {
  const url = Netlify.env.get('PUBLIC_SUPABASE_URL')
  const key = Netlify.env.get('PUBLIC_SUPABASE_KEY')
  if (!url || !key) {
    console.error('supabase ping: missing PUBLIC_SUPABASE_URL or PUBLIC_SUPABASE_KEY')
    return new Response(null, { status: 500 })
  }
  const response = await fetch(`${url}/rest/v1/news?select=slug&limit=1`, { headers: { apikey: key } })
  console.log(`supabase ping: ${response.status}`)
  return new Response(null, { status: response.status })
}

export const config = { schedule: '@daily' }
