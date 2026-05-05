export type MnistStoryExperienceStep =
  | 'baseline-draw'
  | 'baseline-result'
  | 'collect-cards'
  | 'retest-draw'
  | 'retest-result'
  | 'complete'

export type MnistStoryExperienceState = {
  step: MnistStoryExperienceStep
  targetDigit: number
  collectedCount: number
  requiredCount: number
}

const STORY_TARGET_DIGIT = 3
const STORY_REQUIRED_SAMPLE_COUNT = 3

const NEXT_STEP: Record<MnistStoryExperienceStep, MnistStoryExperienceStep> = {
  'baseline-draw': 'baseline-result',
  'baseline-result': 'collect-cards',
  'collect-cards': 'retest-draw',
  'retest-draw': 'retest-result',
  'retest-result': 'complete',
  complete: 'complete',
}

export function createInitialMnistStoryExperienceState(): MnistStoryExperienceState {
  return {
    step: 'baseline-draw',
    targetDigit: STORY_TARGET_DIGIT,
    collectedCount: 0,
    requiredCount: STORY_REQUIRED_SAMPLE_COUNT,
  }
}

export function getNextMnistStoryExperienceStep(
  step: MnistStoryExperienceStep,
): MnistStoryExperienceStep {
  return NEXT_STEP[step]
}
