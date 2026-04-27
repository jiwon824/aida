import { describe, expect, it } from 'vitest'

import { getMnistTrainingSamples } from './mnistTraining'
import type { MnistSample } from '../types'

function sample(label: number): MnistSample {
  return {
    imageData: new Float32Array(28 * 28),
    label,
    collectedAt: Date.now(),
  }
}

describe('mnistTraining', () => {
  it('uses every collected sample for browser retraining', () => {
    const samples = [
      ...Array.from({ length: 10 }, () => sample(0)),
      ...Array.from({ length: 10 }, () => sample(1)),
    ]

    expect(getMnistTrainingSamples(samples)).toHaveLength(20)
  })
})
