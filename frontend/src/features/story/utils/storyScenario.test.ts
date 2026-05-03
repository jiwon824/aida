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

  it('redirects authenticated users to advanced mode when every story is completed', async () => {
    const fetchProgress = vi.fn().mockResolvedValue({
      totalCount: 3,
      completedCount: 3,
      nextScenarioCode: null,
      scenarios: [],
    })

    await expect(resolveStoryScenario('authenticated', fetchProgress)).resolves.toEqual({
      scenarioCode: null,
      redirectTo: '/pet',
    })
  })

  it('falls back to PET when progress lookup fails', async () => {
    const fetchProgress = vi.fn().mockRejectedValue(new Error('failed'))

    await expect(resolveStoryScenario('authenticated', fetchProgress)).resolves.toEqual({
      scenarioCode: 'PET',
      redirectTo: null,
    })
  })
})
