import { describe, expect, it } from 'vitest'

import { isMnistViewportBlocked } from './mnistViewportGuard'

describe('mnistViewportGuard', () => {
  it('blocks the 1280 by 800 baseline viewport', () => {
    expect(isMnistViewportBlocked({ width: 1280, height: 800 })).toBe(true)
  })

  it('blocks screens at or smaller than the 1280 by 800 minimum size', () => {
    expect(isMnistViewportBlocked({ width: 1200, height: 800 })).toBe(true)
    expect(isMnistViewportBlocked({ width: 1280, height: 799 })).toBe(true)
    expect(isMnistViewportBlocked({ width: 1280, height: 900 })).toBe(true)
    expect(isMnistViewportBlocked({ width: 1440, height: 800 })).toBe(true)
  })

  it('allows screens larger than 1280 by 800', () => {
    expect(isMnistViewportBlocked({ width: 1281, height: 801 })).toBe(false)
    expect(isMnistViewportBlocked({ width: 1440, height: 900 })).toBe(false)
  })
})
