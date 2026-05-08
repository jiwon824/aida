import type { LearningScenarioCode } from '../../utils/storyProgress'
import type { RagStoryCharacterPlacement, StoryScene } from '../../types'
import {
  getRagCappyPlacement,
  type RagViewport,
} from '../data/ragCharacterLayouts'

export const RAG_S208_TO_S209_TRANSITION_MS = 1600

export type RagCappyTransitionState = {
  active: boolean
  targetSceneId: string | null
}

export function shouldStartRagCappyTransition(
  scenarioCode: LearningScenarioCode,
  scene: StoryScene,
) {
  return (
    scenarioCode === 'RAG'
    && scene.sourceId === 'S208'
    && scene.nextSceneId === 'rag-s209'
  )
}

export function isRagCappyTransitionActive(
  transition: RagCappyTransitionState,
) {
  return transition.active && transition.targetSceneId === 'rag-s209'
}

export function getRagCappyTransitionTargetPlacement(
  viewport: RagViewport,
): RagStoryCharacterPlacement {
  return getRagCappyPlacement(viewport)
}
