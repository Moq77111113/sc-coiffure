type Probe = { getExtension(name: 'WEBGL_lose_context'): { loseContext(): void } | null }

export type Environment = {
  matchMedia(query: string): { matches: boolean }
  document: { createElement(tag: 'canvas'): { getContext(kind: 'webgl2'): Probe | null } }
}

export function canAnimate(environment: Environment): boolean {
  if (environment.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return false
  }
  return hasWebGl2(environment)
}

function hasWebGl2(environment: Environment): boolean {
  try {
    const probe = environment.document.createElement('canvas').getContext('webgl2')
    probe?.getExtension('WEBGL_lose_context')?.loseContext()
    return probe !== null
  } catch {
    return false
  }
}
