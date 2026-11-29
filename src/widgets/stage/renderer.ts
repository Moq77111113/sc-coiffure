import { Vector2, WebGLRenderer, type Camera, type Scene } from 'three'

export type Shot = {
  scene: Scene
  camera: Camera
  resize(width: number, height: number): void
  advance(time: number, delta: number): void
}

export type Stage = { kind: 'playing' } | { kind: 'failed'; error: string }

type Start = { kind: 'ready'; renderer: WebGLRenderer } | { kind: 'failed'; error: string }

const pixelRatioCap = 2
/** Seconds, bounds the first step after a hidden tab or an off-screen pause. */
const deltaCap = 0.05
const fadeIn = 400

export function playStage(mount: HTMLElement, shot: Shot): Stage {
  const start = startRenderer()
  if (start.kind === 'failed') {
    return start
  }
  const { renderer } = start
  mount.append(renderer.domElement)
  fit(renderer, mount, shot)
  new ResizeObserver(() => fit(renderer, mount, shot)).observe(mount)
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
  let visible = false
  let frame = 0
  let last = 0
  let time = 0
  const draw = (now: number): void => {
    const delta = Math.min(deltaCap, (now - last) / 1000)
    last = now
    time += delta
    shot.advance(time, delta)
    renderer.render(shot.scene, shot.camera)
    reveal(renderer.domElement)
    frame = requestAnimationFrame(draw)
  }
  const schedule = (): void => {
    cancelAnimationFrame(frame)
    if (visible && !document.hidden) {
      frame = requestAnimationFrame(draw)
    }
  }
  new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false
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
