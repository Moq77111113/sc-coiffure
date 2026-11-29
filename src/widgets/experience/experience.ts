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
      void play(section, mount)
    },
    { rootMargin: nearViewport },
  )
  observer.observe(section)
}

async function play(section: HTMLElement, mount: HTMLElement): Promise<void> {
  const { playLock } = await import('./lock-scene')
  const stage = playLock(section, mount)
  if (stage.kind === 'failed') {
    console.warn('experience: stills kept', stage.error)
  }
}

wait()
