import { describe, expect, it } from 'vitest'

import { isMnistViewportBlocked } from './mnistViewportGuard'

describe('mnistViewportGuard', () => {
  it('allows the 1280 by 800 baseline viewport', () => {
    expect(isMnistViewportBlocked({ width: 1280, height: 800 })).toBe(false)
  })

  it('blocks screens narrower than the 1280 by 800 ratio', () => {
    expect(isMnistViewportBlocked({ width: 1200, height: 800 })).toBe(true)
    expect(isMnistViewportBlocked({ width: 1280, height: 900 })).toBe(true)
  })

  it('allows smaller screens when they keep the 1280 by 800 ratio', () => {
    expect(isMnistViewportBlocked({ width: 960, height: 600 })).toBe(false)
  })
})
