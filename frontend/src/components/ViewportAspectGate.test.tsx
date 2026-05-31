import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

describe('ViewportAspectGate', () => {
  it('guards every route without unmounting the active route tree', () => {
    const source = readFileSync(resolve(__dirname, './ViewportAspectGate.tsx'), 'utf8')
    const appSource = readFileSync(resolve(__dirname, '../App.tsx'), 'utf8')
    const css = readFileSync(resolve(__dirname, '../index.css'), 'utf8')

    expect(source).not.toContain('useLocation')
    expect(source).not.toContain('GUARDED_PATH_PREFIXES')
    expect(source).not.toContain('shouldGuardPath')
    expect(source).toContain('isMnistViewportBlocked')
    expect(source).toContain('viewport-aspect-gate-message')
    expect(appSource.indexOf('<Routes>')).toBeLessThan(appSource.indexOf('<ViewportAspectGate />'))
    expect(css).toContain('.viewport-aspect-gate')
    expect(css).toContain('z-index: 10000')
    expect(css).toContain('word-break: keep-all')
    expect(css).toContain('.viewport-aspect-gate-message span')
  })
})
