import { afterPaint } from '~/widgets/stage/after-paint'
import type { GpuSurface, Stage } from '~/widgets/stage/renderer'
import { stageSettled } from '~/widgets/stage/stage-settled'
import { stageSurface } from '~/widgets/stage/stage-surface'
import { showStills } from './stills'
import { trackSteps } from './step-tracker'

function start(): void {
  const section = document.querySelector<HTMLElement>('#experience')
  const mount = section?.querySelector<HTMLElement>('.mount')
  const cover = document.querySelector<HTMLElement>('#cover')
  if (!section || !mount || !cover) {
    return
  }
  trackSteps(section, cover)
  afterPaint(() => void choose(section, mount))
}

async function choose(section: HTMLElement, mount: HTMLElement): Promise<void> {
  await settle(section, mount)
  document.dispatchEvent(new Event(stageSettled))
}

async function settle(section: HTMLElement, mount: HTMLElement): Promise<void> {
  const surface = stageSurface(window)
  if (surface.kind === 'still') {
    showStills(section)
    return
  }
  mount.addEventListener('webglcontextlost', () => showStills(section), { capture: true, once: true })
  const stage = await lockStage(section, mount, surface)
  if (stage.kind === 'failed') {
    console.warn('experience: stills shown', stage.error)
    showStills(section)
  }
}

async function lockStage(section: HTMLElement, mount: HTMLElement, surface: GpuSurface): Promise<Stage> {
  try {
    const { playLock } = await import('./lock-scene')
    return await playLock(section, mount, surface)
  } catch (error) {
    return { kind: 'failed', error: String(error) }
  }
}

start()
