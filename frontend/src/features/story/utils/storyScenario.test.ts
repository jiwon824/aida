import { describe, expect, it, vi } from 'vitest'

import { resolveStoryScenario } from './storyScenario'

describe('resolveStoryScenario', () => {
  it('starts onboarding users from PET without calling the progress API', async () => {
    const fetchProgress = vi.fn()

    await expect(resolveStoryScenario('onboarding', fetchProgress)).resolves.toEqual({
      scenarioCode: 'PET',
      redirectTo: null,
    })
    expect(fetchProgress).not.toHaveBeenCalled()
  })

  it('uses the next scenario from progress for authenticated users', async () => {
    const fetchProgress = vi.fn().mockResolvedValue({
      totalCount: 3,
      completedCount: 1,
      nextScenarioCode: 'MNIST',
      scenarios: [],
    })

    await expect(resolveStoryScenario('authenticated', fetchProgress)).resolves.toEqual({
      scenarioCode: 'MNIST',
      redirectTo: null,
    })
  })

  it('redirects authenticated users home when every story is completed', async () => {
    const fetchProgress = vi.fn().mockResolvedValue({
      totalCount: 3,
      completedCount: 3,
      nextScenarioCode: null,
      scenarios: [],
    })

    await expect(resolveStoryScenario('authenticated', fetchProgress)).resolves.toEqual({
      scenarioCode: null,
      redirectTo: '/home',
    })
  })

  it('falls back to PET when progress lookup fails', async () => {
    const fetchProgress = vi.fn().mockRejectedValue(new Error('failed'))

    await expect(resolveStoryScenario('authenticated', fetchProgress)).resolves.toEqual({
      scenarioCode: 'PET',
      redirectTo: null,
    })
  })

  it('reuses the same authenticated progress lookup while one is already in flight', async () => {
    let resolveProgress: ((value: {
      totalCount: number
      completedCount: number
      nextScenarioCode: 'PET'
      scenarios: []
    }) => void) | undefined

    const fetchProgress = vi.fn().mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveProgress = resolve
        }),
    )

    const first = resolveStoryScenario('authenticated', fetchProgress)
    const second = resolveStoryScenario('authenticated', fetchProgress)

    expect(fetchProgress).toHaveBeenCalledTimes(1)

    resolveProgress?.({
      totalCount: 3,
      completedCount: 0,
      nextScenarioCode: 'PET',
      scenarios: [],
    })

    await expect(first).resolves.toEqual({
      scenarioCode: 'PET',
      redirectTo: null,
    })
    await expect(second).resolves.toEqual({
      scenarioCode: 'PET',
      redirectTo: null,
    })
  })

  it('keeps different authenticated lookups separate when fetch functions differ', async () => {
    let resolveFirst: ((value: {
      totalCount: number
      completedCount: number
      nextScenarioCode: 'PET'
      scenarios: []
    }) => void) | undefined
    let resolveSecond: ((value: {
      totalCount: number
      completedCount: number
      nextScenarioCode: null
      scenarios: []
    }) => void) | undefined

    const firstFetchProgress = vi.fn().mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveFirst = resolve
        }),
    )
    const secondFetchProgress = vi.fn().mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveSecond = resolve
        }),
    )

    const first = resolveStoryScenario('authenticated', firstFetchProgress)
    const second = resolveStoryScenario('authenticated', secondFetchProgress)

    expect(firstFetchProgress).toHaveBeenCalledTimes(1)
    expect(secondFetchProgress).toHaveBeenCalledTimes(1)

    resolveFirst?.({
      totalCount: 3,
      completedCount: 0,
      nextScenarioCode: 'PET',
      scenarios: [],
    })
    resolveSecond?.({
      totalCount: 3,
      completedCount: 3,
      nextScenarioCode: null,
      scenarios: [],
    })

    await expect(first).resolves.toEqual({
      scenarioCode: 'PET',
      redirectTo: null,
    })
    await expect(second).resolves.toEqual({
      scenarioCode: null,
      redirectTo: '/home',
    })
  })
})
