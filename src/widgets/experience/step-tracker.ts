import { insideSteps, neighbour, restingIndex, stepsAhead } from './snap-scope'

/** Milliseconds without scroll that count as a landing where `scrollend` is missing. */
const settle = 150

/** Pixels a finger must move the page before a release counts as a swipe to the next step. */
const nudge = 24

/** Milliseconds between wheel events that split two gestures: a trackpad's inertia tail stays one gesture. */
const wheelGap = 250

/** Ratio of a step in view that makes it the lock's target where `scrollsnapchanging` is missing. */
const majority = 0.6

/** Snaps the page step by step inside the experience, points the lock at the step about to land, shows a caption once it has landed. */
export function trackSteps(section: HTMLElement, cover: HTMLElement): void {
  const items = [...section.querySelectorAll<HTMLElement>('article[data-step]')].flatMap((article) => article.parentElement ?? [])
  const targets = [cover, ...items]
  section.dataset['captions'] = 'landed'
  const aim = (target: Element | null): void => point(section, targets, target)
  watchTargets(targets, aim)
  watchLanding(() => land(items, targets, aim))
  watchSwipes(section, targets)
  addEventListener('scroll', () => scope(section), { passive: true })
  addEventListener('resize', () => scope(section))
  scope(section)
  land(items, targets, aim)
}

/** Native snapping lands on the stop nearest a gesture's end, a short swipe or one wheel notch would come back: each gesture heads to the next stop. */
function watchSwipes(section: HTMLElement, targets: HTMLElement[]): void {
  const step = (from: number, moved: number): void => {
    const direction = Math.sign(moved) as 1 | -1
    if (Math.abs(moved) < nudge || !stepsAhead(section.getBoundingClientRect(), innerHeight, direction)) {
      return
    }
    scrollTo({ top: neighbour(stops(targets), from, direction), behavior: 'smooth' })
  }
  let start = scrollY
  addEventListener('touchstart', () => (start = scrollY), { passive: true })
  addEventListener('touchend', () => step(start, scrollY - start), { passive: true })
  let last = 0
  addEventListener('wheel', (event) => {
    const fresh = event.timeStamp - last > wheelGap
    last = event.timeStamp
    if (fresh) {
      step(scrollY, Math.sign(event.deltaY) * nudge)
    }
  }, { passive: true })
}

function stops(targets: HTMLElement[]): number[] {
  return targets.map((target) => target.getBoundingClientRect().top + scrollY)
}

function scope(section: HTMLElement): void {
  const box = section.getBoundingClientRect()
  document.documentElement.toggleAttribute('data-snap', insideSteps(box, innerHeight))
}

function point(section: HTMLElement, targets: HTMLElement[], target: Element | null): void {
  const index = targets.findIndex((candidate) => candidate === target)
  if (index < 0) {
    return
  }
  setActive(section, Math.max(0, index - 1))
}

function setActive(section: HTMLElement, index: number): void {
  if (section.dataset['active'] === String(index)) {
    return
  }
  section.dataset['active'] = String(index)
  section.dispatchEvent(new Event('stepchange'))
}

function land(items: HTMLElement[], targets: HTMLElement[], aim: (target: Element | null) => void): void {
  const resting = targets[restingIndex(targets.map((target) => target.getBoundingClientRect().top))]
  items.forEach((item) => item.toggleAttribute('data-landed', item === resting))
  aim(resting ?? null)
}

function watchTargets(targets: HTMLElement[], aim: (target: Element | null) => void): void {
  if ('onscrollsnapchanging' in window) {
    document.addEventListener('scrollsnapchanging', (event) => aim((event as Event & { snapTargetBlock: Element | null }).snapTargetBlock))
    return
  }
  const observer = new IntersectionObserver(
    (entries) => entries.filter((entry) => entry.intersectionRatio >= majority).forEach((entry) => aim(entry.target)),
    { threshold: majority },
  )
  targets.forEach((target) => observer.observe(target))
}

function watchLanding(landed: () => void): void {
  const leave = (): void => document.querySelectorAll('[data-landed]').forEach((item) => item.removeAttribute('data-landed'))
  let timer: ReturnType<typeof setTimeout> | undefined
  addEventListener('scroll', () => {
    leave()
    if ('onscrollend' in window) {
      return
    }
    clearTimeout(timer)
    timer = setTimeout(landed, settle)
  }, { passive: true })
  addEventListener('scrollend', landed)
}
