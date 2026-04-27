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
  it('adds a collected second-round sample to both cumulative samples and round data', async () => {
    const storage = createMemoryMnistStorage()
    const savedSample = await storage.addCumulativeSample(sample(5))
    storage.addSample(2, savedSample)

    expect(await storage.getSamples()).toHaveLength(1)
    expect(storage.getRoundData(2).samples).toHaveLength(1)
    expect(storage.getRoundData(2).samples[0]?.id).toBe(savedSample.id)
  })

  it('keeps baseline prediction records separate from collected training samples', async () => {
    const storage = createMemoryMnistStorage()

    storage.addBaselineRecord({ predicted: 0, confidence: 0.9 })

    expect(storage.getBaselineRecords()).toHaveLength(1)
    expect(await storage.getSamples()).toHaveLength(0)
    expect(storage.getRoundData(2).samples).toHaveLength(0)
  })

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
