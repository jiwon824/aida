import { request } from '@/api/client'
import type { LearningScenarioCode, LearningScenarioProgress } from '@/features/story/utils/storyProgress'

export type CompleteLearningScenarioResponse = {
  scenarioCode: LearningScenarioCode
  completed: boolean
  completedAt: string
}

export function fetchLearningScenarioProgress(): Promise<LearningScenarioProgress> {
  return request<LearningScenarioProgress>('/learning-scenarios/progress')
}

export function completeLearningScenario(
  scenarioCode: LearningScenarioCode,
): Promise<CompleteLearningScenarioResponse> {
  return request<CompleteLearningScenarioResponse>(`/learning-scenarios/${scenarioCode}/complete`, {
    method: 'POST',
  })
}
