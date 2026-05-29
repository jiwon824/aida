import { describe, expect, it, vi } from 'vitest'

import { resolveStoryCompletionDestination } from './storyCompletionDestination'

describe('resolveStoryCompletionDestination', () => {
  it('sends onboarding users to the next story entry without saving completion', async () => {
    const completeScenario = vi.fn()
    const fetchProgress = vi.fn()

    await expect(
      resolveStoryCompletionDestination('onboarding', 'PET', completeScenario, fetchProgress),
    ).resolves.toEqual({ destination: '/story', nextScenarioAlreadyCompleted: false })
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
    ).resolves.toEqual({ destination: '/story/mnist', nextScenarioAlreadyCompleted: false })
    expect(completeScenario).toHaveBeenCalledWith('PET')
  })

  it('flags the next scenario as already completed when revisiting an earlier replay path', async () => {
    const completeScenario = vi.fn().mockResolvedValue(undefined)
    const fetchProgress = vi.fn().mockResolvedValue({
      totalCount: 3,
      completedCount: 3,
      nextScenarioCode: null,
      scenarios: [
        { scenarioCode: 'PET', completed: true, completedAt: '2025-01-01' },
        { scenarioCode: 'MNIST', completed: true, completedAt: '2025-01-02' },
        { scenarioCode: 'RAG', completed: true, completedAt: '2025-01-03' },
      ],
    })

    await expect(
      resolveStoryCompletionDestination('authenticated', 'PET', completeScenario, fetchProgress),
    ).resolves.toEqual({ destination: '/story/mnist', nextScenarioAlreadyCompleted: true })
  })

  it('flags RAG as already completed when replaying MNIST after all stories are done', async () => {
    const completeScenario = vi.fn().mockResolvedValue(undefined)
    const fetchProgress = vi.fn().mockResolvedValue({
      totalCount: 3,
      completedCount: 3,
      nextScenarioCode: null,
      scenarios: [
        { scenarioCode: 'PET', completed: true, completedAt: '2025-01-01' },
        { scenarioCode: 'MNIST', completed: true, completedAt: '2025-01-02' },
        { scenarioCode: 'RAG', completed: true, completedAt: '2025-01-03' },
      ],
    })

    await expect(
      resolveStoryCompletionDestination('authenticated', 'MNIST', completeScenario, fetchProgress),
    ).resolves.toEqual({ destination: '/story/rag', nextScenarioAlreadyCompleted: true })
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
    ).resolves.toEqual({ destination: '/story/rag', nextScenarioAlreadyCompleted: false })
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
    ).resolves.toEqual({ destination: '/story/rag', nextScenarioAlreadyCompleted: false })
  })

  it('opens the deterministic next story route when completion save fails before the final story', async () => {
    const completeScenario = vi.fn().mockRejectedValue(new Error('failed'))
    const fetchProgress = vi.fn()

    await expect(
      resolveStoryCompletionDestination('authenticated', 'MNIST', completeScenario, fetchProgress),
    ).resolves.toEqual({ destination: '/story/rag', nextScenarioAlreadyCompleted: false })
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
    ).resolves.toEqual({ destination: '/story/ending', nextScenarioAlreadyCompleted: false })
  })

  it('falls back to the ending story when final story completion save fails', async () => {
    const completeScenario = vi.fn().mockRejectedValue(new Error('failed'))
    const fetchProgress = vi.fn()

    await expect(
      resolveStoryCompletionDestination('authenticated', 'RAG', completeScenario, fetchProgress),
    ).resolves.toEqual({ destination: '/story/ending', nextScenarioAlreadyCompleted: false })
  })
})
