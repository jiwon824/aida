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

export type MnistStoryExperienceStepContent = {
  missionTitle: string
  missionHint: string
  actionLabel: string
}

const STORY_TARGET_DIGIT = 3
const STORY_REQUIRED_SAMPLE_COUNT = 3
const STORY_BASELINE_MISREAD_DIGIT = 5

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

export function advanceMnistStoryExperienceState(
  state: MnistStoryExperienceState,
): MnistStoryExperienceState {
  if (state.step === 'collect-cards' && state.collectedCount < state.requiredCount) {
    const nextCollectedCount = state.collectedCount + 1

    return {
      ...state,
      step: nextCollectedCount >= state.requiredCount ? 'retest-draw' : state.step,
      collectedCount: nextCollectedCount,
    }
  }

  return {
    ...state,
    step: getNextMnistStoryExperienceStep(state.step),
  }
}

export function getMnistStoryExperienceStepContent(
  step: MnistStoryExperienceStep,
): MnistStoryExperienceStepContent {
  switch (step) {
    case 'baseline-draw':
      return {
        missionTitle: '',
        missionHint: '',
        actionLabel: 'AI에게 보여주기',
      }
    case 'baseline-result':
      return {
        missionTitle: '',
        missionHint: '',
        actionLabel: '다음',
      }
    case 'collect-cards':
      return {
        missionTitle: '',
        missionHint: '',
        actionLabel: '카드 저장하기',
      }
    case 'retest-draw':
      return {
        missionTitle: '',
        missionHint: '',
        actionLabel: '다시 확인하기',
      }
    case 'retest-result':
      return {
        missionTitle: '',
        missionHint: '',
        actionLabel: '다음',
      }
    case 'complete':
      return {
        missionTitle: '카드 만들기 완료',
        missionHint: '여러 모양을 보여줬어요',
        actionLabel: '완료',
      }
  }
}

export function getMnistStoryExperienceVerdict(
  step: MnistStoryExperienceStep,
  targetDigit: number,
): number | null {
  if (step === 'baseline-result') return STORY_BASELINE_MISREAD_DIGIT
  if (step === 'retest-result') return targetDigit
  return null
}

export function getMnistStoryExperienceRewardSlotLabel(
  filled: boolean,
  _index: number,
  targetDigit: number,
) {
  return filled ? `${targetDigit}` : '?'
}

export function getMnistStoryExperienceProgressLabel(
  state: MnistStoryExperienceState,
) {
  if (state.step !== 'collect-cards') return null
  return `카드 ${state.collectedCount}/${state.requiredCount}`
}
