import { openingStatus } from '~/entities/opening/status'
import { statusLabel } from '~/entities/opening/status-label'

const minute = 60_000

function start(): void {
  const pill = document.querySelector<HTMLElement>('[data-status]')
  if (!pill) {
    return
  }
  const label = pill.querySelector<HTMLElement>('[data-label]')
  if (!label) {
    return
  }
  show(pill, label)
  setInterval(() => show(pill, label), minute)
}

function show(pill: HTMLElement, label: HTMLElement): void {
  const status = openingStatus(new Date())
  const text = statusLabel(status)
  pill.dataset['state'] = status.kind
  label.textContent = text
  label.title = text
}

start()
