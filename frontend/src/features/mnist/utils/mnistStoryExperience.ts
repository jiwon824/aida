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
  title: string
  speaker: '워니' | '아이' | '우체국 AI'
  body: string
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
        title: '3번지 편지를 써볼까요?',
        speaker: '워니',
        body: '손글씨 숫자 3을 크게 써서 우체국 AI에게 보여주세요.',
        actionLabel: 'AI에게 보여주기',
      }
    case 'baseline-result':
      return {
        title: 'AI가 5로 봤어요',
        speaker: '우체국 AI',
        body: '처음 보는 3 모양이라 5와 비슷하다고 생각했어요.',
        actionLabel: '숫자 카드 만들기',
      }
    case 'collect-cards':
      return {
        title: '3 카드 3장을 모아요',
        speaker: '아이',
        body: '같은 3도 조금씩 다르게 써서 AI가 여러 모양을 보게 해요.',
        actionLabel: '다 모았어요',
      }
    case 'retest-draw':
      return {
        title: '다시 3을 보여줘요',
        speaker: '워니',
        body: '방금 모은 숫자 카드를 배운 뒤 어떻게 보는지 확인해요.',
        actionLabel: '다시 확인하기',
      }
    case 'retest-result':
      return {
        title: '이번엔 3으로 봤어요',
        speaker: '우체국 AI',
        body: '여러 3을 보고 나니 낯선 손글씨도 더 잘 알아봤어요.',
        actionLabel: '스토리로 돌아가기',
      }
    case 'complete':
      return {
        title: '숫자 카드 보완 완료',
        speaker: '아이',
        body: 'AI는 다양한 예시를 볼수록 헷갈림을 줄일 수 있어요.',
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
