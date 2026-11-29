import { PerspectiveCamera, Scene } from 'three'
import { port } from '~/entities/port/port'
import { followAmbiance } from '~/widgets/stage/follow-ambiance'
import { playStage, type Shot, type Stage } from '~/widgets/stage/renderer'
import { createSky, fitSky, paintSky } from '~/widgets/stage/sky'
import { createBuildings } from './buildings'
import { flyIn } from './fly-in'
import { createGround } from './ground'
import { createPin } from './pin'
import { paintPort, portLight } from './port-light'
import { createSea } from './sea'

const sand: [number, number, number] = [0.87, 0.83, 0.77]

/** Share of the screen height the view rises by, the salon clears the visit card below. */
const lift = 0.24

export function playPort(section: HTMLElement, mount: HTMLElement): Promise<Stage> {
  return playStage(mount, () => portShot(section))
}

function portShot(section: HTMLElement): Shot {
  const { footprints, water, bounds } = port()
  const light = portLight()
  const camera = new PerspectiveCamera(50, 1, 2, 6000)
  const sky = createSky()
  const scene = new Scene().add(
    sky.mesh,
    createGround(bounds.size, light),
    createSea(water, bounds.size, light),
    createBuildings(footprints, bounds.size, light),
    createPin(),
  )
  const ambiance = followAmbiance()
  return {
    scene,
    camera,
    resize(width, height) {
      camera.aspect = width / height
      camera.setViewOffset(width, height, 0, height * lift, width, height)
      camera.updateProjectionMatrix()
      fitSky(sky, width, height)
    },
    advance(time) {
      const view = flyIn(scrollProgress(section))
      camera.position.set(...view.position)
      camera.lookAt(...view.target)
      const { golden, night } = ambiance()
      paintPort(light, { golden, night }, time)
      paintSky(sky, { tone: sand, golden, dark: night, time })
    },
  }
}

function scrollProgress(section: HTMLElement): number {
  const box = section.getBoundingClientRect()
  const travel = box.height - innerHeight
  if (travel <= 0) {
    return 1
  }
  return -box.top / travel
}
