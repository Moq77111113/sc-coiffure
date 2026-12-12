import { expect, test } from 'vitest'
import { summary } from './summary'

test('SummaryKeepsShortFirstParagraph', () => {
  expect(summary('Fermé du 5 au 17 janvier.\n\nRéouverture le 18.')).toBe('Fermé du 5 au 17 janvier.')
})

test('SummaryCutsLongTextOnWordBoundary', () => {
  const text = `${'travaux '.repeat(30)}fin`
  const cut = summary(text)
  expect(cut.length).toBeLessThanOrEqual(155)
  expect(cut).toMatch(/travaux…$/)
})
