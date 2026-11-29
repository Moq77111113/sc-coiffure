import { approach } from './approach'

type Point = { x: number; y: number }

/** Radians per dragged pixel, kept low: the spec asks for a light touch. */
const sensitivity = 0.0015
const damping = 0.9
const horizontal = 1.5
const frameRate = 60

export function dragSpin(area: HTMLElement): (delta: number) => number {
  let angle = 0
  let speed = 0
  let last: Point = { x: 0, y: 0 }
  area.addEventListener('pointerdown', (event) => {
    last = { x: event.clientX, y: event.clientY }
  })
  area.addEventListener('pointermove', (event) => {
    if (event.buttons === 0) {
      return
    }
    speed += push(last, event)
    last = { x: event.clientX, y: event.clientY }
  })
  return (delta) => {
    speed = approach(speed, 0, 1 - damping, delta)
    angle += speed * delta * frameRate
    return angle
  }
}

function push(last: Point, event: PointerEvent): number {
  const dx = event.clientX - last.x
  const dy = event.clientY - last.y
  if (Math.abs(dx) <= horizontal * Math.abs(dy)) {
    return 0
  }
  return dx * sensitivity
}
