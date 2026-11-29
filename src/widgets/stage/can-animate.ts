export type Environment = {
  matchMedia(query: string): { matches: boolean }
  document: { createElement(tag: 'canvas'): { getContext(kind: 'webgl2'): unknown } }
}

export function canAnimate(environment: Environment): boolean {
  if (environment.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return false
  }
  return environment.document.createElement('canvas').getContext('webgl2') !== null
}
