import { getStoryScenarioPath } from './storyRoutePath'

export type LearningScenarioCode = 'PET' | 'MNIST' | 'RAG'

export type LearningScenarioProgressItem = {
  scenarioCode: LearningScenarioCode
  completed: boolean
  completedAt: string | null
}

export type LearningScenarioProgress = {
  totalCount: number
  completedCount: number
  nextScenarioCode: LearningScenarioCode | null
  scenarios: LearningScenarioProgressItem[]
}

export type StoryLauncherStatus = 'first' | 'next' | 'final' | 'completed'

export type StoryLauncherState = {
  status: StoryLauncherStatus
  scenarioCode: LearningScenarioCode | null
  primaryPath: string
}

export function getStoryLauncherState(progress: LearningScenarioProgress): StoryLauncherState {
  if (!progress.nextScenarioCode) {
    return {
      status: 'completed',
      scenarioCode: null,
      primaryPath: '/home',
    }
  }

  const remainingCount = progress.totalCount - progress.completedCount

  return {
    status: progress.completedCount === 0 ? 'first' : remainingCount === 1 ? 'final' : 'next',
    scenarioCode: progress.nextScenarioCode,
    primaryPath: getStoryScenarioPath(progress.nextScenarioCode),
  }
}
