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
    return {
      ...state,
      collectedCount: state.collectedCount + 1,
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
        missionTitle: '이번 숫자 3',
        missionHint: '크게 써보세요',
        actionLabel: 'AI에게 보여주기',
      }
    case 'baseline-result':
      return {
        missionTitle: 'AI 예측: 5',
        missionHint: '3을 5로 헷갈렸어요',
        actionLabel: '숫자 카드 모으기',
      }
    case 'collect-cards':
      return {
        missionTitle: '3번 편지 우표 만들기',
        missionHint: '우체국 AI가 배울 수 있게 3을 세 번 써요',
        actionLabel: '우표 붙이기',
      }
    case 'retest-draw':
      return {
        missionTitle: '다시 숫자 3',
        missionHint: '새로 배운 AI에게 보여주세요',
        actionLabel: '다시 확인하기',
      }
    case 'retest-result':
      return {
        missionTitle: 'AI 예측: 3',
        missionHint: '이번에는 3으로 알아봤어요',
        actionLabel: '마을로 돌아가기',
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
  index: number,
  targetDigit: number,
) {
  return filled ? `${targetDigit}번 우표` : `빈 우표칸 ${index + 1}`
}

export function getMnistStoryExperienceProgressLabel(
  state: MnistStoryExperienceState,
) {
  if (state.step !== 'collect-cards') return null
  return `우표 ${state.collectedCount}/${state.requiredCount}`
}
