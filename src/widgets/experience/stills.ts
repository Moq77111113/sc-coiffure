import { stepPosition } from './step-position'

function follow(): void {
  const stage = document.querySelector<HTMLElement>('#experience .stage')
  const articles = [...document.querySelectorAll<HTMLElement>('#experience article[data-step]')]
  const stills = [...document.querySelectorAll<HTMLImageElement>('#experience .stage img[data-step]')]
  if (!stage || articles.length === 0) {
    return
  }
  let frame = 0
  const schedule = (): void => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => show(articles, stills))
  }
  addEventListener('scroll', schedule, { passive: true })
  addEventListener('resize', schedule)
  show(articles, stills)
}

function show(articles: HTMLElement[], stills: HTMLImageElement[]): void {
  const centres = articles.map((article) => {
    const box = article.getBoundingClientRect()
    return box.top + box.height / 2
  })
  const current = Math.round(stepPosition(centres, innerHeight / 2))
  const step = articles[current]?.dataset['step']
  stills.forEach((still) => still.classList.toggle('on', still.dataset['step'] === step))
}

follow()
