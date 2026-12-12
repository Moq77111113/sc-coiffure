import { afterScroll } from '~/widgets/stage/after-scroll'
import type { GpuSurface, Stage } from '~/widgets/stage/renderer'
import { stageSettled } from '~/widgets/stage/stage-settled'
import { stageSurface } from '~/widgets/stage/stage-surface'
import { cueDive, type Cue } from './dive'

function start(): void {
  const section = document.querySelector<HTMLElement>('#port')
  const mount = section?.querySelector<HTMLElement>('.mount')
  if (!section || !mount) {
    return
  }
  const inView = watchView(section)
  document.addEventListener(stageSettled, () => afterScroll(() => void settle(section, mount, inView)), { once: true })
}

/** Share of the map on screen, kept current; once the scene plays it also cues the dive. */
function watchView(section: HTMLElement): () => number {
  let ratio = 0
  new IntersectionObserver(
    (entries) => {
      ratio = entries.at(-1)?.intersectionRatio ?? ratio
      cue(section, ratio)
    },
    { threshold: [0, 0.6] },
  ).observe(section)
  return () => ratio
}

function cue(section: HTMLElement, ratio: number): void {
  const current = section.dataset['dive'] as Cue | undefined
  if (!current) {
    return
  }
  section.dataset['dive'] = cueDive(current, ratio)
}

async function settle(section: HTMLElement, mount: HTMLElement, inView: () => number): Promise<void> {
  const surface = stageSurface(window)
  if (surface.kind === 'still') {
    showStill(section)
    return
  }
  mount.addEventListener('webglcontextlost', () => showStill(section), { capture: true, once: true })
  const stage = await portStage(section, mount, surface)
  if (stage.kind === 'failed') {
    console.warn('port map: still shown', stage.error)
    showStill(section)
    return
  }
  section.dataset['dive'] = cueDive('ready', inView())
}

function showStill(section: HTMLElement): void {
  section.dataset['stage'] = 'still'
}

async function portStage(section: HTMLElement, mount: HTMLElement, surface: GpuSurface): Promise<Stage> {
  try {
    const { playPort } = await import('./port-scene')
    return await playPort(section, mount, surface)
  } catch (error) {
    return { kind: 'failed', error: String(error) }
  }
}

start()
