import { approach } from './approach'
import { frameRate } from './frame-rate'

type Point = { x: number; y: number }

export type Spin = { angle: number; speed: number }

/** Radians per dragged pixel, kept low: the spec asks for a light touch. */
const sensitivity = 0.0015
const damping = 0.9
const slope = 1.5

export function dragSpin(area: HTMLElement): (delta: number) => number {
  let spin: Spin = { angle: 0, speed: 0 }
  let pointer = -1
  let last: Point = { x: 0, y: 0 }
  area.addEventListener('pointerdown', (event) => {
    pointer = event.pointerId
    last = point(event)
  })
  area.addEventListener('pointermove', (event) => {
    if (event.pointerId !== pointer || event.buttons === 0) {
      return
    }
    const kick = push(last, point(event))
    last = point(event)
    if (kick === 0) {
      return
    }
    spin = { ...spin, speed: spin.speed + kick }
    holdSelection(area)
  })
  addEventListener('pointerup', () => releaseSelection(area))
  addEventListener('pointercancel', () => releaseSelection(area))
  return (delta) => {
    spin = turn(spin, delta)
    return spin.angle
  }
}

export function push(from: Point, to: Point): number {
  const dx = to.x - from.x
  const dy = to.y - from.y
  if (Math.abs(dx) <= slope * Math.abs(dy)) {
    return 0
  }
  return dx * sensitivity
}

export function turn(spin: Spin, delta: number): Spin {
  const speed = approach(spin.speed, 0, 1 - damping, delta)
  return { angle: spin.angle + speed * delta * frameRate, speed }
}

function point(event: PointerEvent): Point {
  return { x: event.clientX, y: event.clientY }
}

function holdSelection(area: HTMLElement): void {
  area.style.userSelect = 'none'
  getSelection()?.removeAllRanges()
}

function releaseSelection(area: HTMLElement): void {
  area.style.userSelect = ''
}
