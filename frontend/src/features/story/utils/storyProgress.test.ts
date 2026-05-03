import { describe, expect, it } from 'vitest'

import { getStoryLauncherState } from './storyProgress'

describe('getStoryLauncherState', () => {
  it('starts with PET when no scenario is completed', () => {
    expect(getStoryLauncherState({ totalCount: 3, completedCount: 0, nextScenarioCode: 'PET', scenarios: [] })).toEqual({
      status: 'first',
      scenarioCode: 'PET',
      primaryPath: '/story/pet',
    })
  })

  it('starts the next story from the backend nextScenarioCode', () => {
    expect(getStoryLauncherState({ totalCount: 3, completedCount: 1, nextScenarioCode: 'MNIST', scenarios: [] })).toEqual({
      status: 'next',
      scenarioCode: 'MNIST',
      primaryPath: '/story/mnist',
    })
  })

  it('marks the final story when only one scenario remains', () => {
    expect(getStoryLauncherState({ totalCount: 3, completedCount: 2, nextScenarioCode: 'RAG', scenarios: [] })).toEqual({
      status: 'final',
      scenarioCode: 'RAG',
      primaryPath: '/story/rag',
    })
  })

  it('opens the advanced mode after every story is completed', () => {
    expect(getStoryLauncherState({ totalCount: 3, completedCount: 3, nextScenarioCode: null, scenarios: [] })).toEqual({
      status: 'completed',
      scenarioCode: null,
      primaryPath: '/pet',
    })
  })
})
