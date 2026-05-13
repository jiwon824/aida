import type { BgmKey } from './bgm'

export type StoryBgmScenarioCode = 'PET' | 'MNIST' | 'RAG'

export function getStoryBgmKey(scenarioCode: StoryBgmScenarioCode): BgmKey | null {
  if (scenarioCode === 'MNIST') return 'mnist'
  if (scenarioCode === 'RAG') return 'rag'
  return null
}
