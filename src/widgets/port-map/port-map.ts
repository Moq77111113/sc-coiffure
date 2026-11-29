import { canAnimate } from '~/widgets/stage/can-animate'
import type { Stage } from '~/widgets/stage/renderer'

const nearViewport = '200px'

function wait(): void {
  const section = document.querySelector<HTMLElement>('#port')
  const mount = section?.querySelector<HTMLElement>('.mount')
  if (!section || !mount) {
    return
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) {
        return
      }
      observer.disconnect()
      if (!canAnimate(window)) {
        return
      }
      void play(section, mount)
    },
    { rootMargin: nearViewport },
  )
  observer.observe(section)
}

async function play(section: HTMLElement, mount: HTMLElement): Promise<void> {
  const stage = await portStage(section, mount)
  if (stage.kind === 'failed') {
    console.warn('port map: still kept', stage.error)
  }
}

async function portStage(section: HTMLElement, mount: HTMLElement): Promise<Stage> {
  try {
    const { playPort } = await import('./port-scene')
    return await playPort(section, mount)
  } catch (error) {
    return { kind: 'failed', error: String(error) }
  }
}

wait()
