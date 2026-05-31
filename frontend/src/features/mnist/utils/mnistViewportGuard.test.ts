import { describe, expect, it } from 'vitest'

import { isMnistViewportBlocked } from './mnistViewportGuard'

describe('mnistViewportGuard', () => {
  it('allows the 1000 by 600 baseline viewport', () => {
    expect(isMnistViewportBlocked({ width: 1000, height: 600 })).toBe(false)
  })

  it('blocks screens smaller than the 1000 by 600 minimum size', () => {
    expect(isMnistViewportBlocked({ width: 999, height: 600 })).toBe(true)
    expect(isMnistViewportBlocked({ width: 1000, height: 599 })).toBe(true)
  })

  it('allows screens at or larger than 1000 by 600', () => {
    expect(isMnistViewportBlocked({ width: 1000, height: 720 })).toBe(false)
    expect(isMnistViewportBlocked({ width: 1440, height: 900 })).toBe(false)
  })
})
