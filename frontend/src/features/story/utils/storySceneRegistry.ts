import {
  getInitialRagStoryScene,
  getNextRagStorySceneId,
  getPreviousRagStorySceneId,
  getRagStoryScene,
} from '../data/ragStory'
import {
  getInitialMnistStoryScene,
  getMnistStoryScene,
  getNextMnistStorySceneId,
  getPreviousMnistStorySceneId,
} from '../mnist/mnistStory'
import {
  getInitialOnboardingStoryScene,
  getNextOnboardingStorySceneId,
  getPreviousOnboardingStorySceneId,
  getOnboardingStoryScene,
} from '../data/onboardingStory'
import {
  getInitialMnistStoryScene,
  getMnistStoryScene,
  getNextMnistStorySceneId,
  getPreviousMnistStorySceneId,
} from '../mnist/mnistStory'
import type { StoryScene } from '../types'
import type { LearningScenarioCode } from './storyProgress'

type RagPhase = 'intro' | 'ending'

export function getInitialSceneIdForScenario(scenarioCode: LearningScenarioCode, ragPhase: RagPhase = 'intro') {
  if (scenarioCode === 'RAG') {
    return getInitialRagStoryScene(ragPhase).id
  }

  if (scenarioCode === 'MNIST') {
    return getInitialMnistStoryScene().id
  }

  return getInitialOnboardingStoryScene().id
}

export function getSceneForScenario(scenarioCode: LearningScenarioCode, sceneId: string): StoryScene {
  if (scenarioCode === 'RAG') {
    return getRagStoryScene(sceneId)
  }

  if (scenarioCode === 'MNIST') {
    return getMnistStoryScene(sceneId)
  }

  return getOnboardingStoryScene(sceneId)
}

export function getNextSceneIdForScenario(scenarioCode: LearningScenarioCode, sceneId: string) {
  if (scenarioCode === 'RAG') {
    return getNextRagStorySceneId(sceneId)
  }

  if (scenarioCode === 'MNIST') {
    return getNextMnistStorySceneId(sceneId)
  }

  return getNextOnboardingStorySceneId(sceneId)
}

export function getPreviousSceneIdForScenario(scenarioCode: LearningScenarioCode, sceneId: string) {
  if (scenarioCode === 'RAG') {
    return getPreviousRagStorySceneId(sceneId)
  }

  if (scenarioCode === 'MNIST') {
    return getPreviousMnistStorySceneId(sceneId)
  }

  return getPreviousOnboardingStorySceneId(sceneId)
}
