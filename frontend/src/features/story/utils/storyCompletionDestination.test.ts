import { describe, expect, it, vi } from 'vitest'

import { resolveStoryCompletionDestination } from './storyCompletionDestination'

describe('resolveStoryCompletionDestination', () => {
  it('sends onboarding users to the next story entry without saving completion', async () => {
    const completeScenario = vi.fn()
    const fetchProgress = vi.fn()

    await expect(
      resolveStoryCompletionDestination('onboarding', 'PET', completeScenario, fetchProgress),
    ).resolves.toBe('/story')
    expect(completeScenario).not.toHaveBeenCalled()
    expect(fetchProgress).not.toHaveBeenCalled()
  })

  it('saves completion and opens the next story route when another story remains', async () => {
    const completeScenario = vi.fn().mockResolvedValue(undefined)
    const fetchProgress = vi.fn().mockResolvedValue({
      totalCount: 3,
      completedCount: 1,
      nextScenarioCode: 'MNIST',
      scenarios: [],
    })

    await expect(
      resolveStoryCompletionDestination('authenticated', 'PET', completeScenario, fetchProgress),
    ).resolves.toBe('/story/mnist')
    expect(completeScenario).toHaveBeenCalledWith('PET')
  })

  it('opens the RAG story route after completing MNIST when RAG is next', async () => {
    const completeScenario = vi.fn().mockResolvedValue(undefined)
    const fetchProgress = vi.fn().mockResolvedValue({
      totalCount: 3,
      completedCount: 2,
      nextScenarioCode: 'RAG',
      scenarios: [],
    })

    await expect(
      resolveStoryCompletionDestination('authenticated', 'MNIST', completeScenario, fetchProgress),
    ).resolves.toBe('/story/rag')
    expect(completeScenario).toHaveBeenCalledWith('MNIST')
  })

  it('opens the deterministic next story route when progress still reports the completed scenario', async () => {
    const completeScenario = vi.fn().mockResolvedValue(undefined)
    const fetchProgress = vi.fn().mockResolvedValue({
      totalCount: 3,
      completedCount: 1,
      nextScenarioCode: 'MNIST',
      scenarios: [],
    })

    await expect(
      resolveStoryCompletionDestination('authenticated', 'MNIST', completeScenario, fetchProgress),
    ).resolves.toBe('/story/rag')
  })

  it('opens the deterministic next story route when completion save fails before the final story', async () => {
    const completeScenario = vi.fn().mockRejectedValue(new Error('failed'))
    const fetchProgress = vi.fn()

    await expect(
      resolveStoryCompletionDestination('authenticated', 'MNIST', completeScenario, fetchProgress),
    ).resolves.toBe('/story/rag')
  })

  it('opens the ending story after completing RAG even when every scenario is complete', async () => {
    const completeScenario = vi.fn().mockResolvedValue(undefined)
    const fetchProgress = vi.fn().mockResolvedValue({
      totalCount: 3,
      completedCount: 3,
      nextScenarioCode: null,
      scenarios: [],
    })

    await expect(
      resolveStoryCompletionDestination('authenticated', 'RAG', completeScenario, fetchProgress),
    ).resolves.toBe('/story/ending')
  })

  it('falls back to the ending story when final story completion save fails', async () => {
    const completeScenario = vi.fn().mockRejectedValue(new Error('failed'))
    const fetchProgress = vi.fn()

    await expect(
      resolveStoryCompletionDestination('authenticated', 'RAG', completeScenario, fetchProgress),
    ).resolves.toBe('/story/ending')
  })
})
