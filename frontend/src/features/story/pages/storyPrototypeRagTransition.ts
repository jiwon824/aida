import type { StoryScene } from '../types'
import type { StoryEntryMode } from '../utils/storyCompletionAction'
import type { LearningScenarioCode } from '../utils/storyProgress'
import { shouldStartRagCappyTransition } from '../rag/utils/ragStoryTransition'

type NextStoryPrototypeStateArgs = {
  scenarioCode: LearningScenarioCode
  scene: StoryScene
  isTransitioningRagCappy: boolean
}

type KeyboardAdvanceStateArgs = NextStoryPrototypeStateArgs & {
  canAdvanceDialogue: boolean
}

type StoryPrototypeAdvanceLabelArgs = {
  entryMode: StoryEntryMode
  scenarioCode: LearningScenarioCode
  scene: StoryScene
}

type RagExperienceEntrySceneArgs = Pick<StoryPrototypeAdvanceLabelArgs, 'scenarioCode' | 'scene'>

export type StoryPrototypeAdvanceState =
  | { type: 'ignore' }
  | { type: 'start-rag-cappy-transition'; transitionSceneId: string; targetSceneId: string }
  | { type: 'advance-to-next-scene'; targetSceneId: string }
  | { type: 'finish-story' }

export function getNextStoryPrototypeState({
  scenarioCode,
  scene,
  isTransitioningRagCappy,
}: NextStoryPrototypeStateArgs): StoryPrototypeAdvanceState {
  if (isTransitioningRagCappy) return { type: 'ignore' }

  if (shouldStartRagCappyTransition(scenarioCode, scene) && scene.nextSceneId) {
    return {
      type: 'start-rag-cappy-transition',
      transitionSceneId: scene.nextSceneId,
      targetSceneId: 'rag-s212',
    }
  }

  if (scene.nextSceneId) {
    return {
      type: 'advance-to-next-scene',
      targetSceneId: scene.nextSceneId,
    }
  }

  return { type: 'finish-story' }
}

export function getStoryPrototypeKeyboardAdvanceState({
  canAdvanceDialogue,
  isTransitioningRagCappy,
}: KeyboardAdvanceStateArgs) {
  if (isTransitioningRagCappy) return 'locked' as const
  return canAdvanceDialogue ? 'enabled' as const : 'disabled' as const
}

export function isDirectRagExperienceEntryScene({
  scenarioCode,
  scene,
}: RagExperienceEntrySceneArgs) {
  return scenarioCode === 'RAG' && scene.id === 'rag-s218'
}

export function getStoryPrototypeAdvanceLabel({
  entryMode,
  scenarioCode,
  scene,
}: StoryPrototypeAdvanceLabelArgs) {
  if (scene.nextSceneId) return '다음'
  if (entryMode === 'onboarding') return '마을로 이동하기'
  if (isDirectRagExperienceEntryScene({ scenarioCode, scene })) return '다음'
  if (scenarioCode !== 'RAG') return '다음'

  return '스토리 완료'
}
