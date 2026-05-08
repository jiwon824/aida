import type { LearningScenarioCode } from '../../utils/storyProgress'
import type { RagStoryCharacterPlacement, StoryScene } from '../../types'
import {
  getRagCappyPlacement,
  type RagViewport,
} from '../data/ragCharacterLayouts'

export const RAG_S210_TO_S212_TRANSITION_MS = 1600

export type RagCappyTransitionState = {
  active: boolean
  transitionSceneId: string | null
  targetSceneId: string | null
}

export function shouldStartRagCappyTransition(
  scenarioCode: LearningScenarioCode,
  scene: StoryScene,
) {
  return (
    scenarioCode === 'RAG'
    && scene.sourceId === 'S210'
    && scene.nextSceneId === 'rag-s211'
  )
}

export function isRagCappyTransitionActive(
  transition: RagCappyTransitionState,
) {
  return (
    transition.active
    && transition.transitionSceneId === 'rag-s211'
    && transition.targetSceneId === 'rag-s212'
  )
}

export function getRagCappyTransitionTargetPlacement(
  viewport: RagViewport,
): RagStoryCharacterPlacement {
  return getRagCappyPlacement(viewport)
}
