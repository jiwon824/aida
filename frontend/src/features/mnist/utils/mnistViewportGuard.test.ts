import { describe, expect, it } from 'vitest'

import { isMnistViewportBlocked } from './mnistViewportGuard'

describe('mnistViewportGuard', () => {
  it('allows the 1200 by 700 baseline viewport', () => {
    expect(isMnistViewportBlocked({ width: 1200, height: 700 })).toBe(false)
  })

  it('blocks screens smaller than the 1200 by 700 minimum size', () => {
    expect(isMnistViewportBlocked({ width: 1199, height: 700 })).toBe(true)
    expect(isMnistViewportBlocked({ width: 1200, height: 699 })).toBe(true)
  })

  it('allows screens at or larger than 1200 by 700', () => {
    expect(isMnistViewportBlocked({ width: 1200, height: 720 })).toBe(false)
    expect(isMnistViewportBlocked({ width: 1440, height: 900 })).toBe(false)
  })
})
