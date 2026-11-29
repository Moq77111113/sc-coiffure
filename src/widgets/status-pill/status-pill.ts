import { openingStatus } from '~/entities/opening/status'
import { statusLabel } from '~/entities/opening/status-label'

const minute = 60_000

function start(): void {
  const pill = document.querySelector<HTMLElement>('[data-status]')
  if (!pill) {
    return
  }
  show(pill)
  setInterval(() => show(pill), minute)
}

function show(pill: HTMLElement): void {
  const status = openingStatus(new Date())
  pill.dataset['state'] = status.kind
  pill.querySelector('[data-label]')!.textContent = statusLabel(status)
}

start()
