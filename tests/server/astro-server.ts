import { spawn } from 'node:child_process'

export type Site = { url: string; stop: () => Promise<void> }

export const startDeadline = 60_000

export async function startSite(port: number, env: Record<string, string>): Promise<Site> {
  const flags = ['dev', '--port', String(port), '--host', '127.0.0.1', '--ignore-lock']
  const server = spawn('node_modules/.bin/astro', flags, {
    env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '', ...env },
    stdio: 'ignore',
  })
  const url = `http://127.0.0.1:${port}`
  await answering(url)
  return {
    url,
    stop: async () => {
      server.kill()
    },
  }
}

async function answering(url: string): Promise<void> {
  const until = Date.now() + startDeadline
  while (Date.now() < until) {
    const reached = await fetch(`${url}/tarifs`).then(
      (response) => response.ok,
      () => false,
    )
    if (reached) {
      return
    }
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
  throw new Error(`astro dev not answering on ${url}`)
}
