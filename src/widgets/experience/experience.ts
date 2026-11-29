import { canAnimate } from '~/widgets/stage/can-animate'
import type { Stage } from '~/widgets/stage/renderer'

const nearViewport = '200px'

function wait(): void {
  const section = document.querySelector<HTMLElement>('#experience')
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
  const stage = await lockStage(section, mount)
  if (stage.kind === 'failed') {
    console.warn('experience: stills kept', stage.error)
  }
}

async function lockStage(section: HTMLElement, mount: HTMLElement): Promise<Stage> {
  try {
    const { playLock } = await import('./lock-scene')
    return await playLock(section, mount)
  } catch (error) {
    return { kind: 'failed', error: String(error) }
  }
}

wait()
