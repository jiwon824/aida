import { describe, expect, it } from 'vitest'

import {
  getMnistCollectionSamplesForGallery,
  getMnistCollectionSamplesForProgress,
} from './mnistCollection'
import type { MnistSample } from '../types'

function sample(label: number): MnistSample {
  return {
    imageData: new Float32Array(28 * 28),
    label,
    collectedAt: Date.now(),
  }
}

describe('mnistCollection', () => {
  it('counts tutorial collection progress from the current round, not cumulative gallery samples', () => {
    const firstRoundSamples = Array.from({ length: 10 }, () => sample(7))
    const secondRoundSamples: MnistSample[] = []

    const progressSamples = getMnistCollectionSamplesForProgress({
      collected: secondRoundSamples,
      gallerySamples: firstRoundSamples,
      mode: 'tutorial',
    })

    expect(progressSamples).toHaveLength(0)
  })

  it('counts newly added second-round tutorial samples even when first-round gallery samples exist', () => {
    const firstRoundSamples = Array.from({ length: 10 }, () => sample(7))
    const secondRoundSamples = [sample(7), sample(7)]

    const progressSamples = getMnistCollectionSamplesForProgress({
      collected: secondRoundSamples,
      gallerySamples: [...firstRoundSamples, ...secondRoundSamples],
      mode: 'tutorial',
    })

    expect(progressSamples).toHaveLength(2)
  })

  it('shows current-round samples in the tutorial gallery so deletion matches progress counts', () => {
    const firstRoundSamples = Array.from({ length: 10 }, () => sample(0))
    const secondRoundSamples = [sample(0), sample(0)]

    const gallerySamples = getMnistCollectionSamplesForGallery({
      collected: secondRoundSamples,
      gallerySamples: [...firstRoundSamples, ...secondRoundSamples],
      mode: 'tutorial',
    })

    expect(gallerySamples).toBe(secondRoundSamples)
  })

  it('shows cumulative samples in the challenge gallery', () => {
    const collected = [sample(1)]
    const cumulativeSamples = [sample(1), sample(2), sample(3)]

    const gallerySamples = getMnistCollectionSamplesForGallery({
      collected,
      gallerySamples: cumulativeSamples,
      mode: 'challenge',
    })

    expect(gallerySamples).toBe(cumulativeSamples)
  })

  it('counts challenge progress from cumulative gallery samples', () => {
    const collected = [sample(1)]
    const gallerySamples = [sample(1), sample(2), sample(3)]

    const progressSamples = getMnistCollectionSamplesForProgress({
      collected,
      gallerySamples,
      mode: 'challenge',
    })

    expect(progressSamples).toHaveLength(3)
  })
})
