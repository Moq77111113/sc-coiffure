export type ShareImage = { url: string; width: number; height: number }

/** Size of public/og.jpg, the Open Graph recommended 1200 × 630. */
export function shareImage(site: URL): ShareImage {
  return { url: new URL('/og.jpg', site).href, width: 1200, height: 630 }
}
