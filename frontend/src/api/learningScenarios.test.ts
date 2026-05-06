import { describe, expect, it, vi } from 'vitest'

import { request } from '@/api/client'
import { completeLearningScenario, fetchLearningScenarioProgress } from './learningScenarios'

vi.mock('@/api/client', () => ({
  request: vi.fn(),
}))

const requestMock = vi.mocked(request)

describe('learningScenarios api', () => {
  it('fetches scenario progress', async () => {
    requestMock.mockResolvedValueOnce({
      totalCount: 3,
      completedCount: 0,
      nextScenarioCode: 'PET',
      scenarios: [],
    })

    await expect(fetchLearningScenarioProgress()).resolves.toEqual({
      totalCount: 3,
      completedCount: 0,
      nextScenarioCode: 'PET',
      scenarios: [],
    })
    expect(requestMock).toHaveBeenCalledWith('/learning-scenarios/progress')
  })

  it('marks a scenario as completed', async () => {
    requestMock.mockResolvedValueOnce({
      scenarioCode: 'PET',
      completed: true,
      completedAt: '2026-05-03T00:00:00',
    })

    await expect(completeLearningScenario('PET')).resolves.toEqual({
      scenarioCode: 'PET',
      completed: true,
      completedAt: '2026-05-03T00:00:00',
    })
    expect(requestMock).toHaveBeenCalledWith('/learning-scenarios/PET/complete', {
      method: 'POST',
    })
  })
})
