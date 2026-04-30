import { describe, expect, it } from 'vitest'

import { buildDemoReflection } from './petDemoFallback'
import type { DatasetItem } from './datasetLoader'

const testItems: DatasetItem[] = [
  { path: '/cat-1.png', label: 0 },
  { path: '/dog-1.png', label: 1 },
  { path: '/cat-2.png', label: 0 },
  { path: '/dog-2.png', label: 1 },
]

describe('buildDemoReflection', () => {
  it('returns deterministic fallback results when model training or prediction is unavailable', () => {
    const first = buildDemoReflection(testItems, 'round1')
    const second = buildDemoReflection(testItems, 'round2')

    expect(first.results).toHaveLength(testItems.length)
    expect(second.results).toHaveLength(testItems.length)
    expect(first.acc).toBeLessThan(second.acc)
    expect(first.results.some((result) => !result.correct)).toBe(true)
    expect(second.results.every((result) => result.confidence >= 70)).toBe(true)
  })

  it('handles empty test data without crashing the pet flow', () => {
    const fallback = buildDemoReflection([], 'round1')

    expect(fallback.acc).toBe(0)
    expect(fallback.results).toEqual([])
  })
})
