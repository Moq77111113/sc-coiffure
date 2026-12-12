import { PerspectiveCamera, Scene, type WebGLRenderer } from 'three'
import type { Ambiance } from '~/entities/ambiance/ambiance'
import { port } from '~/entities/port/port'
import { clearZone, type Box } from '~/widgets/stage/clear-zone'
import { followAmbiance } from '~/widgets/stage/follow-ambiance'
import { playStage, type GpuSurface, type Shot, type Stage } from '~/widgets/stage/renderer'
import { createSky, fitSky, paintSky } from '~/widgets/stage/sky'
import { createBuildings } from './buildings'
import { bakeDepth, createHeightView, createSunView, type Coverage } from './depth-view'
import { flyIn } from './fly-in'
import { createGround } from './ground'
import { createPin } from './pin'
import { paintPort, portLight, shading } from './port-light'
import { diveProgress } from './dive'
import { createSea } from './sea'
import { shadowCoverage, widestShadow } from './shadow-coverage'
import { sunDirection } from './sun-direction'

const sand: [number, number, number] = [0.87, 0.83, 0.77]

const sunTexels = 2048

const topTexels = 1024

/** Share of the screen height under the pill, kept out of the clear zone. */
const pillShare = 0.1

export function playPort(section: HTMLElement, mount: HTMLElement, surface: GpuSurface): Promise<Stage> {
  return playStage(mount, surface, (renderer) => portShot(section, mount, renderer))
}

function portShot(section: HTMLElement, mount: HTMLElement, renderer: WebGLRenderer): Shot {
  const { footprints, water, bounds } = port()
  const sunView = createSunView(widestShadow, sunTexels)
  const topView = createHeightView(widestShadow, topTexels)
  const light = portLight(sunView, topView)
  const glsl = shading(sunTexels)
  const camera = new PerspectiveCamera(50, 1, 2, 6000)
  const sky = createSky()
  const scene = new Scene().add(
    sky.mesh,
    createGround(bounds.size, light, glsl),
    createSea(water, bounds.size, light, glsl),
    createBuildings(footprints, bounds.size, light, glsl),
    createPin(),
  )
  const ambiance = followAmbiance()
  let baked: Ambiance | undefined
  let covered: Coverage = { centre: [0, 0, 0], reach: 0 }
  let size = { width: 1, height: 1 }
  let dive: Dive = { kind: 'waiting' }
  let focus = { x: 0, y: 0 }
  return {
    scene,
    camera,
    resize(width, height) {
      size = { width, height }
      camera.aspect = width / height
      focus = salonFocus(section, mount)
      fitSky(sky, width, height, { x: 0.5, y: 0.45 })
    },
    advance(time) {
      const current = ambiance()
      dive = nextDive(section, dive, time)
      const progress = progressOf(section, dive, time)
      const view = flyIn(progress)
      const coverage = shadowCoverage(view)
      if (current !== baked || moved(covered, coverage)) {
        bakeDepth(sunView, renderer, scene, sunDirection(current.sun), coverage)
        bakeDepth(topView, renderer, scene, [0, 1, 0], coverage)
        light.uSunTexel.value = (2 * coverage.reach) / sunTexels
        light.uTopMetre.value = 1 / (2 * coverage.reach)
        baked = current
        covered = coverage
      }
      camera.position.set(...view.position)
      camera.lookAt(...view.target)
      camera.setViewOffset(size.width, size.height, focus.x * size.width * progress, focus.y * size.height * progress, size.width, size.height)
      camera.updateProjectionMatrix()
      paintPort(light, current, time)
      paintSky(sky, { tone: sand, golden: current.golden, dark: current.night, time })
    },
  }
}

/** Metres the shadow square may drift before the map is baked again, a quarter texel at its narrowest. */
const drift = 0.03

function moved(from: Coverage, to: Coverage): boolean {
  const shift = Math.hypot(to.centre[0] - from.centre[0], to.centre[2] - from.centre[2])
  return shift > drift || Math.abs(to.reach - from.reach) > drift
}

function salonFocus(section: HTMLElement, mount: HTMLElement): { x: number; y: number } {
  const card = section.querySelector<HTMLElement>('.overlay > *')
  const overlay = section.querySelector<HTMLElement>('.overlay')
  if (!card || !overlay) {
    return { x: 0, y: 0 }
  }
  const width = mount.clientWidth
  const height = mount.clientHeight
  const zone = clearZone({ left: 0, top: height * pillShare, right: width, bottom: height }, restingCard(card, overlay, mount, height))
  return { x: 0.5 - (zone.left + zone.right) / (2 * width), y: 0.5 - (zone.top + zone.bottom) / (2 * height) }
}

function restingCard(card: HTMLElement, overlay: HTMLElement, mount: HTMLElement, height: number): Box {
  const box = card.getBoundingClientRect()
  const end = overlay.getBoundingClientRect().bottom
  const left = mount.getBoundingClientRect().left
  return { left: box.left - left, top: height - (end - box.top), right: box.right - left, bottom: height - (end - box.bottom) }
}

type Dive = { kind: 'waiting' } | { kind: 'diving'; start: number }

function nextDive(section: HTMLElement, dive: Dive, time: number): Dive {
  if (section.dataset['dive'] !== 'play') {
    return { kind: 'waiting' }
  }
  if (dive.kind === 'waiting') {
    return { kind: 'diving', start: time }
  }
  return dive
}

/** Share of the dive shown: the salon once landed, the sea while waiting. */
function progressOf(section: HTMLElement, dive: Dive, time: number): number {
  if (section.dataset['dive'] === 'done') {
    return 1
  }
  if (dive.kind === 'waiting') {
    return 0
  }
  const progress = diveProgress(time - dive.start)
  if (progress >= 1) {
    section.dataset['dive'] = 'done'
  }
  return progress
}
