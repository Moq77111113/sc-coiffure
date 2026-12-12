import { PerspectiveCamera, Scene } from 'three'
import { blendLooks, looks, type Blend, type Look } from '~/entities/look/look'
import { clearZone } from '~/widgets/stage/clear-zone'
import { followAmbiance } from '~/widgets/stage/follow-ambiance'
import { playStage, type GpuSurface, type Shot, type Stage } from '~/widgets/stage/renderer'
import { createSky, fitSky, paintSky } from '~/widgets/stage/sky'
import { approach } from './approach'
import { dragSpin } from './drag-spin'
import { growth } from './lock/growth'
import { createLock, poseLock } from './lock/lock'
import type { Pointer } from './lock/strand-count'
import { lockFraming } from './lock-framing'
import { morphAt, retarget, still, type Morph } from './morph'
import { restingLayout } from './resting-layout'

const fov = 34
const velocityCap = 1.2

export function playLock(section: HTMLElement, mount: HTMLElement, surface: GpuSurface): Promise<Stage> {
  return playStage(mount, surface, () => lockShot(section, mount))
}

function lockShot(section: HTMLElement, mount: HTMLElement): Shot {
  const articles = [...section.querySelectorAll<HTMLElement>('article[data-step]')]
  const camera = new PerspectiveCamera(fov, 1, 0.1, 100)
  const sky = createSky()
  const lock = createLock(pointer(), navigator.hardwareConcurrency)
  const scene = new Scene().add(sky.mesh, lock.pivot)
  const spin = dragSpin(section)
  const ambiance = followAmbiance()
  let morph: Morph = still(activeStep(section), 0)
  let step = morph.to
  let dark = ambiance().night
  const frame = (width: number, height: number): void => {
    const layout = restingLayout(mount, articles)
    const framing = lockFraming(clearZone(layout.screen, layout.text), { width: mount.clientWidth, height: mount.clientHeight }, fov)
    camera.aspect = width / height
    camera.position.set(0, 0, framing.distance)
    camera.setViewOffset(width, height, framing.offset.x * width, framing.offset.y * height, width, height)
    camera.updateProjectionMatrix()
    fitSky(sky, width, height, { x: 0.5 - framing.offset.x, y: 0.5 - framing.offset.y })
  }
  let size = { width: 1, height: 1 }
  void document.fonts.ready.then(() => frame(size.width, size.height))
  return {
    scene,
    camera,
    resize(width, height) {
      size = { width, height }
      frame(width, height)
    },
    advance(time, delta) {
      morph = nextMorph(morph, activeStep(section), time, delta)
      const velocity = Math.min(velocityCap, Math.max(-velocityCap, speed(step, morphAt(morph, time), delta)))
      step = morphAt(morph, time)
      const { golden, night } = ambiance()
      dark = approach(dark, night, 0.05, delta)
      const { blend, share } = blendAt(step)
      poseLock(lock, blend, { time, velocity, rim: 0.35 + dark * 0.9 + golden * 0.6, grow: growth(time) })
      const twirl = Math.sin(share * Math.PI) * 0.9
      lock.pivot.rotation.set(0.15 + velocity * 0.15, time * 0.25 + spin(delta) + step * 1.2 + twirl, -0.1 + Math.sin(time * 0.5) * 0.04)
      lock.pivot.position.y = Math.sin(time * 0.9) * 0.08
      paintSky(sky, { tone: blend.tone, golden, dark, time })
    },
  }
}

function activeStep(section: HTMLElement): number {
  return Number(section.dataset['active'] ?? 0)
}

/** A zero delta marks the first frame after a pause: the lock shows the current step at once. */
function nextMorph(morph: Morph, target: number, time: number, delta: number): Morph {
  if (delta <= 0) {
    return still(target, time)
  }
  return retarget(morph, target, time)
}

/** Steps per second scaled to the prototype's tip drag. */
function speed(from: number, to: number, delta: number): number {
  if (delta <= 0) {
    return 0
  }
  return ((to - from) / delta) * 0.6
}

function blendAt(step: number): { blend: Blend; share: number } {
  const all = looks()
  const from = Math.floor(step)
  const to = Math.min(all.length - 1, from + 1)
  const share = ease(step - from)
  return { blend: blendLooks(all[from] as Look, all[to] as Look, share), share }
}

function pointer(): Pointer {
  if (matchMedia('(pointer: coarse)').matches) {
    return 'coarse'
  }
  return 'fine'
}

function ease(share: number): number {
  return share * share * (3 - 2 * share)
}
