import { describe, expect, it, vi } from 'vitest'

import { resolvePostLoginDestination } from './postLoginDestination'

describe('resolvePostLoginDestination', () => {
  it('keeps the protected path that redirected to login', async () => {
    const fetchProgress = vi.fn()

    await expect(resolvePostLoginDestination({ from: { pathname: '/mnist' } }, fetchProgress)).resolves.toBe('/mnist')
    expect(fetchProgress).not.toHaveBeenCalled()
  })

  it('sends users with remaining stories to story mode', async () => {
    const fetchProgress = vi.fn().mockResolvedValue({
      totalCount: 3,
      completedCount: 1,
      nextScenarioCode: 'MNIST',
      scenarios: [],
    })

    await expect(resolvePostLoginDestination(undefined, fetchProgress)).resolves.toBe('/story')
  })

  it('sends users who finished every story to advanced mode', async () => {
    const fetchProgress = vi.fn().mockResolvedValue({
      totalCount: 3,
      completedCount: 3,
      nextScenarioCode: null,
      scenarios: [],
    })

    await expect(resolvePostLoginDestination(undefined, fetchProgress)).resolves.toBe('/pet')
  })

  it('falls back to story mode when progress lookup fails', async () => {
    const fetchProgress = vi.fn().mockRejectedValue(new Error('failed'))

    await expect(resolvePostLoginDestination(undefined, fetchProgress)).resolves.toBe('/story')
  })
})
