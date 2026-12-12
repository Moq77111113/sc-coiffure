import { Vector2, WebGLRenderer, type Camera, type Scene } from 'three'
import { canDraw } from './can-draw'
import { restart, tick, type Clock } from './frame-clock'
import type { Surface } from './stage-surface'

export type Shot = {
  scene: Scene
  camera: Camera
  resize(width: number, height: number): void
  advance(time: number, delta: number): void
}

export type Stage = { kind: 'playing' } | { kind: 'failed'; error: string }

type Start = { kind: 'ready'; renderer: WebGLRenderer } | { kind: 'failed'; error: string }

export type GpuSurface = Extract<Surface, { kind: 'gpu' }>

const pixelRatioCap = 2
const fadeIn = 400

export async function playStage(mount: HTMLElement, surface: GpuSurface, build: (renderer: WebGLRenderer) => Shot): Promise<Stage> {
  const start = startRenderer(surface)
  if (start.kind === 'failed') {
    return start
  }
  const { renderer } = start
  const shot = build(renderer)
  const canvas = renderer.domElement
  mount.append(canvas)
  fit(renderer, mount, shot)
  const resizer = new ResizeObserver(() => fit(renderer, mount, shot))
  resizer.observe(mount)
  try {
    await renderer.compileAsync(shot.scene, shot.camera)
  } catch (error) {
    resizer.disconnect()
    canvas.remove()
    return { kind: 'failed', error: String(error) }
  }
  const stop = loop(renderer, mount, shot)
  canvas.addEventListener(
    'webglcontextlost',
    () => {
      stop()
      resizer.disconnect()
      canvas.remove()
    },
    { once: true },
  )
  return { kind: 'playing' }
}

function startRenderer({ canvas, context }: GpuSurface): Start {
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0'
  try {
    return { kind: 'ready', renderer: new WebGLRenderer({ canvas, context }) }
  } catch (error) {
    return { kind: 'failed', error: String(error) }
  }
}

function fit(renderer: WebGLRenderer, mount: HTMLElement, shot: Shot): void {
  renderer.setPixelRatio(Math.min(devicePixelRatio, pixelRatioCap))
  renderer.setSize(mount.clientWidth, mount.clientHeight, false)
  const buffer = renderer.getDrawingBufferSize(new Vector2())
  shot.resize(buffer.x, buffer.y)
}

function loop(renderer: WebGLRenderer, mount: HTMLElement, shot: Shot): () => void {
  let entries: IntersectionObserverEntry[] = []
  let frame = 0
  let clock: Clock = { last: 0, time: 0, delta: 0 }
  const paint = (): void => {
    shot.advance(clock.time, clock.delta)
    renderer.render(shot.scene, shot.camera)
    reveal(renderer.domElement)
    frame = requestAnimationFrame(draw)
  }
  const draw = (now: number): void => {
    clock = tick(clock, now)
    paint()
  }
  const resume = (now: number): void => {
    clock = restart(clock, now)
    paint()
  }
  const schedule = (): void => {
    cancelAnimationFrame(frame)
    if (canDraw(entries, document)) {
      frame = requestAnimationFrame(resume)
    }
  }
  const observer = new IntersectionObserver((changes) => {
    entries = changes
    schedule()
  })
  observer.observe(mount)
  document.addEventListener('visibilitychange', schedule)
  return () => {
    observer.disconnect()
    document.removeEventListener('visibilitychange', schedule)
    cancelAnimationFrame(frame)
  }
}

function reveal(canvas: HTMLCanvasElement): void {
  if (canvas.style.opacity !== '0') {
    return
  }
  canvas.style.opacity = '1'
  canvas.animate({ opacity: [0, 1] }, { duration: fadeIn, easing: 'ease-out' })
}
