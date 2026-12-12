export type Surface = { kind: 'gpu'; canvas: HTMLCanvasElement; context: WebGL2RenderingContext } | { kind: 'still' }

export type Environment = {
  matchMedia(query: string): { matches: boolean }
  document: { createElement(tag: 'canvas'): HTMLCanvasElement }
}

/** The stage's own WebGL2 context, created once: the probe is the context the renderer then uses. */
export function stageSurface(environment: Environment): Surface {
  if (environment.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return { kind: 'still' }
  }
  return gpuSurface(environment.document.createElement('canvas'))
}

function gpuSurface(canvas: HTMLCanvasElement): Surface {
  try {
    const context = canvas.getContext('webgl2', { antialias: true, alpha: false })
    if (!context) {
      return { kind: 'still' }
    }
    return { kind: 'gpu', canvas, context }
  } catch {
    return { kind: 'still' }
  }
}
