import { describe, expect, it, vi } from 'vitest'

import { resolveStoryCompletionDestination } from './storyCompletionDestination'

describe('resolveStoryCompletionDestination', () => {
  it('sends onboarding users to the next story entry without saving completion', async () => {
    const completeScenario = vi.fn()
    const fetchProgress = vi.fn()

    await expect(
      resolveStoryCompletionDestination('onboarding', 'PET', completeScenario, fetchProgress),
    ).resolves.toBe('/home')
    expect(completeScenario).not.toHaveBeenCalled()
    expect(fetchProgress).not.toHaveBeenCalled()
  })

  it('saves completion and stays in story when another story remains', async () => {
    const completeScenario = vi.fn().mockResolvedValue(undefined)
    const fetchProgress = vi.fn().mockResolvedValue({
      totalCount: 3,
      completedCount: 1,
      nextScenarioCode: 'MNIST',
      scenarios: [],
    })

    await expect(
      resolveStoryCompletionDestination('authenticated', 'PET', completeScenario, fetchProgress),
    ).resolves.toBe('/story')
    expect(completeScenario).toHaveBeenCalledWith('PET')
  })

  it('sends users back to the learning hub after completing every story', async () => {
    const completeScenario = vi.fn().mockResolvedValue(undefined)
    const fetchProgress = vi.fn().mockResolvedValue({
      totalCount: 3,
      completedCount: 3,
      nextScenarioCode: null,
      scenarios: [],
    })

    await expect(
      resolveStoryCompletionDestination('authenticated', 'RAG', completeScenario, fetchProgress),
    ).resolves.toBe('/home')
  })

  it('falls back to story mode when completion save fails', async () => {
    const completeScenario = vi.fn().mockRejectedValue(new Error('failed'))
    const fetchProgress = vi.fn()

    await expect(
      resolveStoryCompletionDestination('authenticated', 'PET', completeScenario, fetchProgress),
    ).resolves.toBe('/story')
  })
})
