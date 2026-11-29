import { PerspectiveCamera, Scene } from 'three'
import { ambianceAt, type Ambiance } from '~/entities/ambiance/ambiance'
import { blendLooks, looks, type Blend, type Look } from '~/entities/look/look'
import { playStage, type Shot, type Stage } from '~/widgets/stage/renderer'
import { createSky, fitSky, paintSky } from '~/widgets/stage/sky'
import { approach } from './approach'
import { dragSpin } from './drag-spin'
import { frameRate } from './frame-rate'
import { createLock, poseLock } from './lock/lock'
import type { Pointer } from './lock/strand-count'
import { scrollStep } from './scroll-step'

type Motion = { step: number; velocity: number }

const tallScreen = 0.7
const velocityCap = 1.2

export function playLock(section: HTMLElement, mount: HTMLElement): Stage {
  return playStage(mount, () => lockShot(section))
}

function lockShot(section: HTMLElement): Shot {
  const articles = [...section.querySelectorAll<HTMLElement>('article[data-step]')]
  const camera = new PerspectiveCamera(34, 1, 0.1, 100)
  const sky = createSky()
  const lock = createLock(pointer(), navigator.hardwareConcurrency)
  const scene = new Scene().add(sky.mesh, lock.pivot)
  const spin = dragSpin(section)
  const ambiance = followAmbiance()
  let motion: Motion = { step: scrollStep(articles), velocity: 0 }
  let dark = ambiance().night
  return {
    scene,
    camera,
    resize(width, height) {
      camera.aspect = width / height
      camera.position.set(0, 0, cameraDistance(camera.aspect))
      camera.updateProjectionMatrix()
      fitSky(sky, width, height)
    },
    advance(time, delta) {
      motion = move(motion, scrollStep(articles), delta)
      const { golden, night } = ambiance()
      dark = approach(dark, night, 0.05, delta)
      const { blend, share } = blendAt(motion.step)
      const velocity = Math.min(velocityCap, Math.max(-velocityCap, motion.velocity))
      poseLock(lock, blend, { time, velocity, rim: 0.35 + dark * 0.9 + golden * 0.6 })
      const twirl = Math.sin(share * Math.PI) * 0.9
      lock.pivot.rotation.set(0.15 + motion.velocity * 0.15, time * 0.25 + spin(delta) + motion.step * 1.2 + twirl, -0.1 + Math.sin(time * 0.5) * 0.04)
      lock.pivot.position.y = 0.25 + Math.sin(time * 0.9) * 0.08
      paintSky(sky, { tone: blend.tone, golden, dark, time })
    },
  }
}

function move(motion: Motion, target: number, delta: number): Motion {
  if (delta <= 0) {
    return motion
  }
  const step = approach(motion.step, target, 0.06, delta)
  const speed = ((step - motion.step) / (delta * frameRate)) * 10
  return { step, velocity: approach(motion.velocity, speed, 0.15, delta) }
}

function blendAt(step: number): { blend: Blend; share: number } {
  const all = looks()
  const from = Math.floor(step)
  const to = Math.min(all.length - 1, from + 1)
  const share = ease(step - from)
  return { blend: blendLooks(all[from] as Look, all[to] as Look, share), share }
}

function followAmbiance(): () => Ambiance {
  let ambiance = ambianceAt(location.search, new Date())
  document.addEventListener('ambiance', (event) => {
    ambiance = (event as CustomEvent<Ambiance>).detail
  })
  return () => ambiance
}

function pointer(): Pointer {
  if (matchMedia('(pointer: coarse)').matches) {
    return 'coarse'
  }
  return 'fine'
}

function cameraDistance(aspect: number): number {
  if (aspect < tallScreen) {
    return 9.2
  }
  return 7.4
}

function ease(share: number): number {
  return share * share * (3 - 2 * share)
}
