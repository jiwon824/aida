import { describe, expect, it } from 'vitest'

import type { MnistSample } from '@/features/mnist/types'

import { augmentSamples, augmentSamplesAsync } from './mnistAugmentation'

function sample(label = 3): MnistSample {
  const imageData = new Float32Array(28 * 28)
  imageData[14 * 28 + 14] = 1

  return {
    imageData,
    label,
    collectedAt: Date.now(),
  }
}

describe('mnistAugmentation', () => {
  it('creates 30 training variants per original sample', () => {
    expect(augmentSamples([sample()])).toHaveLength(30)
  })

  it('keeps async augmentation count aligned with sync augmentation', async () => {
    await expect(augmentSamplesAsync([sample()])).resolves.toHaveLength(30)
  })
})
