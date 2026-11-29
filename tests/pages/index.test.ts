import { experimental_AstroContainer } from 'astro/container'
import { expect, test } from 'vitest'
import Index from '~/pages/index.astro'

test('IndexPageNamesTheSalon', async () => {
  const container = await experimental_AstroContainer.create()
  const html = await container.renderToString(Index)
  expect(html).toContain('SC Coiffure')
})
