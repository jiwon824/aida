import { describe, expect, it } from 'vitest'

import { createMemoryMnistStorage } from './memoryMnistStorage'
import type { MnistSample } from '../types'

function sample(label: number): MnistSample {
  return {
    imageData: new Float32Array(28 * 28),
    label,
    collectedAt: Date.now(),
  }
}

describe('memoryMnistStorage', () => {
  it('removes a deleted sample from round collection data as well as cumulative samples', async () => {
    const storage = createMemoryMnistStorage()
    const savedSample = await storage.addCumulativeSample(sample(3))
    storage.addSample(2, savedSample)

    await storage.deleteSample(savedSample.id!)

    expect(await storage.getSamples()).toHaveLength(0)
    expect(storage.getRoundData(2).samples).toHaveLength(0)
  })

  it('updates a sample label in round collection data as well as cumulative samples', async () => {
    const storage = createMemoryMnistStorage()
    const savedSample = await storage.addCumulativeSample(sample(3))
    storage.addSample(2, savedSample)

    await storage.updateSample(savedSample.id!, { label: 8 })

    expect((await storage.getSamples())[0]?.label).toBe(8)
    expect(storage.getRoundData(2).samples[0]?.label).toBe(8)
  })
})
