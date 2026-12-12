export function showStills(section: HTMLElement): void {
  const stills = [...section.querySelectorAll<HTMLImageElement>('.stage img[data-step]')]
  section.dataset['stage'] = 'still'
  section.addEventListener('stepchange', () => show(section, stills))
  show(section, stills)
}

function show(section: HTMLElement, stills: HTMLImageElement[]): void {
  const current = stills[Number(section.dataset['active'] ?? 0)]
  stills.forEach((still) => still.classList.toggle('on', still === current))
  current?.parentElement?.style.setProperty('--tone', current.dataset['tone'] ?? '')
}
