const gap = 8

for (const stack of document.querySelectorAll<HTMLElement>('[data-news-stack]')) {
  stack.querySelector('.deck-toggle')?.addEventListener('click', (event) => toggle(stack, event.currentTarget as HTMLElement))
}

function toggle(stack: HTMLElement, button: HTMLElement): void {
  const open = !stack.hasAttribute('data-open')
  const cards = [...stack.querySelectorAll<HTMLElement>('.news-card')]
  let offset = 0
  for (const [index, card] of cards.entries()) {
    card.style.setProperty('--offset', `${offset}px`)
    offset += card.offsetHeight + gap
    card.inert = !open && index > 0
  }
  const first = cards[0]?.offsetHeight ?? 0
  stack.style.setProperty('--unfolded', `${offset - gap - first}px`)
  stack.toggleAttribute('data-open', open)
  button.setAttribute('aria-expanded', String(open))
}
