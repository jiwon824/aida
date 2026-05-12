import { describe, expect, it, vi } from 'vitest'

import {
  getStorySkipDestination,
  resolveStorySkipDestination,
} from './storySkipNavigation'

describe('getStorySkipDestination', () => {
  it('routes each story part to the next story part', () => {
    expect(getStorySkipDestination('onboarding')).toBe('/story/pet/intro')
    expect(getStorySkipDestination('PET')).toBe('/story/mnist')
    expect(getStorySkipDestination('MNIST')).toBe('/story/rag')
    expect(getStorySkipDestination('RAG')).toBe('/story/ending')
  })

  it('marks authenticated story scenarios complete before moving forward', async () => {
    const completeScenario = vi.fn().mockResolvedValue(undefined)

    await expect(
      resolveStorySkipDestination('PET', completeScenario),
    ).resolves.toBe('/story/mnist')
    expect(completeScenario).toHaveBeenCalledWith('PET')
  })

  it('does not save completion when onboarding skips into the pet story', async () => {
    const completeScenario = vi.fn()

    await expect(
      resolveStorySkipDestination('onboarding', completeScenario),
    ).resolves.toBe('/story/pet/intro')
    expect(completeScenario).not.toHaveBeenCalled()
  })

  it('still moves to the deterministic next story if completion save fails', async () => {
    const completeScenario = vi.fn().mockRejectedValue(new Error('failed'))

    await expect(
      resolveStorySkipDestination('MNIST', completeScenario),
    ).resolves.toBe('/story/rag')
  })
})
