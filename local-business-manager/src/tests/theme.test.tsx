import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8')

describe('global theme stylesheet', () => {
  it('includes a reduced-motion override', () => {
    expect(css).toContain('@media (prefers-reduced-motion: reduce)')
    expect(css).toMatch(/animation-duration:\s*0\.01ms\s*!important/)
    expect(css).toMatch(/transition-duration:\s*0\.01ms\s*!important/)
  })

  it('defines dark glass tokens without full-screen blur loops', () => {
    expect(css).toContain('.glass-sidebar')
    expect(css).toContain('.glass-card')
    expect(css).toContain('backdrop-filter: blur(')
    expect(css).not.toMatch(/animation:\s*[^;]*infinite/)
  })

  it('keeps visible focus indicators', () => {
    expect(css).toContain(':focus-visible')
  })
})
