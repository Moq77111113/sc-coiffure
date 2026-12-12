const unlisted = ['/admin']

export function listed(page: string): boolean {
  const { pathname } = new URL(page)
  return !unlisted.some((path) => pathname === path || pathname.startsWith(`${path}/`))
}
