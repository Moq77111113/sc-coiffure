import { Vector2, WebGLRenderer, type Camera, type Scene } from 'three'
import { canDraw } from './can-draw'
import { tick, type Clock } from './frame-clock'

export type Shot = {
  scene: Scene
  camera: Camera
  resize(width: number, height: number): void
  advance(time: number, delta: number): void
}

export type Stage = { kind: 'playing' } | { kind: 'failed'; error: string }

type Start = { kind: 'ready'; renderer: WebGLRenderer } | { kind: 'failed'; error: string }

const pixelRatioCap = 2
const fadeIn = 400

export async function playStage(mount: HTMLElement, build: () => Shot): Promise<Stage> {
  const start = startRenderer()
  if (start.kind === 'failed') {
    return start
  }
  const { renderer } = start
  const shot = build()
  mount.append(renderer.domElement)
  fit(renderer, mount, shot)
  new ResizeObserver(() => fit(renderer, mount, shot)).observe(mount)
  await renderer.compileAsync(shot.scene, shot.camera)
  loop(renderer, mount, shot)
  return { kind: 'playing' }
}

function startRenderer(): Start {
  const canvas = document.createElement('canvas')
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0'
  try {
    return { kind: 'ready', renderer: new WebGLRenderer({ canvas, antialias: true, alpha: true }) }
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

function loop(renderer: WebGLRenderer, mount: HTMLElement, shot: Shot): void {
  let entries: IntersectionObserverEntry[] = []
  let frame = 0
  let clock: Clock = { last: 0, time: 0, delta: 0 }
  const draw = (now: number): void => {
    clock = tick(clock, now)
    shot.advance(clock.time, clock.delta)
    renderer.render(shot.scene, shot.camera)
    reveal(renderer.domElement)
    frame = requestAnimationFrame(draw)
  }
  const schedule = (): void => {
    cancelAnimationFrame(frame)
    if (canDraw(entries, document)) {
      frame = requestAnimationFrame(draw)
    }
  }
  new IntersectionObserver((changes) => {
    entries = changes
    schedule()
  }).observe(mount)
  document.addEventListener('visibilitychange', schedule)
}

function reveal(canvas: HTMLCanvasElement): void {
  if (canvas.style.opacity !== '0') {
    return
  }
  canvas.style.opacity = '1'
  canvas.animate({ opacity: [0, 1] }, { duration: fadeIn, easing: 'ease-out' })
}
