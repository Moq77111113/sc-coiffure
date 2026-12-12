export function siteUrl(site: URL | undefined): URL {
  if (!site) {
    throw new Error('missing site in astro config')
  }
  return site
}
