import { expect, test } from 'vitest'
import { paragraphs } from './paragraphs'

test('ParagraphsSplitOnBlankLines', () => {
  expect(paragraphs('Un\nsuite\n\n\n  Deux  \n')).toEqual(['Un\nsuite', 'Deux'])
  expect(paragraphs('  ')).toEqual([])
})
