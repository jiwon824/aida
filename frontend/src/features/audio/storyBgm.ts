import type { BgmKey } from './bgm'

export type StoryBgmScenarioCode = 'PET' | 'MNIST' | 'RAG'
export type StoryScenarioBgmKey = Extract<BgmKey, 'mnist' | 'rag'>

export function getStoryBgmKey(scenarioCode: StoryBgmScenarioCode): StoryScenarioBgmKey | null {
  if (scenarioCode === 'MNIST') return 'mnist'
  if (scenarioCode === 'RAG') return 'rag'
  return null
}
