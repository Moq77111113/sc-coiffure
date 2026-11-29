import { expect, test } from 'vitest'
import { euros } from './euros'

test('EurosDropsZeroCents', () => expect(euros(3200)).toBe('32 €'))

test('EurosKeepsCentsWithComma', () => expect(euros(3150)).toBe('31,50 €'))
