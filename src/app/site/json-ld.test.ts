import { expect, test } from 'vitest'
import { jsonLd } from './json-ld'

test('JsonLdCannotCloseItsScriptTag', () => {
  const text = jsonLd({ headline: 'x</script><script>alert(1)</script>' })
  expect(text).not.toContain('</script>')
  expect(JSON.parse(text)).toEqual({ headline: 'x</script><script>alert(1)</script>' })
})
