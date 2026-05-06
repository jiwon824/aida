export type MnistStoryExperienceStep =
  | 'collect-cards'
  | 'ready-to-train'
  | 'augmenting'
  | 'test-draw'
  | 'test-result'
  | 'complete'

export type MnistStoryExperienceState = {
  step: MnistStoryExperienceStep
  targetDigit: number
  collectedCount: number
  requiredCount: number
  currentDigitIndex: number
  predictedDigit: number | null
  testDigits: number[]
  testIndex: number
}

export type MnistStoryExperienceStepContent = {
  missionTitle: string
  missionHint: string
  actionLabel: string
}

const STORY_COLLECTION_DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
const STORY_REQUIRED_SAMPLE_COUNT = 3
const STORY_REQUIRED_TEST_DIGIT = 3
const CARD_LABEL = '\uCE74\uB4DC'
const DIGIT_FONT_CLASSES = [
  'mnist-story-digit-font-ongleip',
  'mnist-story-digit-font-yeonji',
  'mnist-story-digit-font-school-wing',
]

const NEXT_STEP: Record<MnistStoryExperienceStep, MnistStoryExperienceStep> = {
  'collect-cards': 'ready-to-train',
  'ready-to-train': 'augmenting',
  augmenting: 'test-draw',
  'test-draw': 'test-result',
  'test-result': 'complete',
  complete: 'complete',
}

export function createMnistStoryExperienceTestDigits(
  random = Math.random,
): number[] {
  const candidates = STORY_COLLECTION_DIGITS.filter(
    (digit) => digit !== STORY_REQUIRED_TEST_DIGIT,
  )
  const testDigits = [STORY_REQUIRED_TEST_DIGIT]

  while (testDigits.length < 3 && candidates.length > 0) {
    const index = Math.min(Math.floor(random() * candidates.length), candidates.length - 1)
    const [digit] = candidates.splice(index, 1)
    testDigits.push(digit)
  }

  return testDigits
}

export function createInitialMnistStoryExperienceState(): MnistStoryExperienceState {
  const testDigits = createMnistStoryExperienceTestDigits()

  return {
    step: 'collect-cards',
    targetDigit: STORY_COLLECTION_DIGITS[0],
    collectedCount: 0,
    requiredCount: STORY_REQUIRED_SAMPLE_COUNT,
    currentDigitIndex: 0,
    predictedDigit: null,
    testDigits,
    testIndex: 0,
  }
}

export function getNextMnistStoryExperienceStep(
  step: MnistStoryExperienceStep,
): MnistStoryExperienceStep {
  return NEXT_STEP[step]
}

export function advanceMnistStoryExperienceState(
  state: MnistStoryExperienceState,
  options: { predictedDigit?: number } = {},
): MnistStoryExperienceState {
  if (state.step === 'collect-cards') {
    const nextCollectedCount = state.collectedCount + 1

    if (nextCollectedCount < state.requiredCount) {
      return {
        ...state,
        collectedCount: nextCollectedCount,
      }
    }

    const nextDigitIndex = state.currentDigitIndex + 1
    const nextDigit = STORY_COLLECTION_DIGITS[nextDigitIndex]

    if (nextDigit !== undefined) {
      return {
        ...state,
        targetDigit: nextDigit,
        collectedCount: 0,
        currentDigitIndex: nextDigitIndex,
      }
    }

    return {
      ...state,
      step: 'ready-to-train',
      collectedCount: state.requiredCount,
      currentDigitIndex: STORY_COLLECTION_DIGITS.length - 1,
      predictedDigit: null,
      testIndex: 0,
    }
  }

  if (state.step === 'ready-to-train') {
    return {
      ...state,
      step: 'augmenting',
    }
  }

  if (state.step === 'augmenting') {
    return {
      ...state,
      step: 'test-draw',
      targetDigit: state.testDigits[0],
      predictedDigit: null,
      testIndex: 0,
    }
  }

  if (state.step === 'test-draw') {
    return {
      ...state,
      step: 'test-result',
      predictedDigit: options.predictedDigit ?? null,
    }
  }

  if (state.step === 'test-result') {
    const nextTestIndex = state.testIndex + 1
    const nextTestDigit = state.testDigits[nextTestIndex]

    if (nextTestDigit !== undefined) {
      return {
        ...state,
        step: 'test-draw',
        targetDigit: nextTestDigit,
        predictedDigit: null,
        testIndex: nextTestIndex,
      }
    }

    return {
      ...state,
      step: 'complete',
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
    case 'collect-cards':
      return {
        missionTitle: '',
        missionHint: '',
        actionLabel: '\uCE74\uB4DC \uC800\uC7A5\uD558\uAE30',
      }
    case 'augmenting':
      return {
        missionTitle: '',
        missionHint: '',
        actionLabel: '',
      }
    case 'ready-to-train':
      return {
        missionTitle: '',
        missionHint: '',
        actionLabel: 'AI \uD559\uC2B5 \uC2DC\uC791',
      }
    case 'test-draw':
      return {
        missionTitle: '',
        missionHint: '',
        actionLabel: 'AI\uC5D0\uAC8C \uBCF4\uC5EC\uC8FC\uAE30',
      }
    case 'test-result':
      return {
        missionTitle: '',
        missionHint: '',
        actionLabel: '\uB2E4\uC74C',
      }
    case 'complete':
      return {
        missionTitle: '',
        missionHint: '',
        actionLabel: '\uC644\uB8CC',
      }
  }
}

export function getMnistStoryExperienceVerdict(
  step: MnistStoryExperienceStep,
  targetDigit: number,
  predictedDigit: number | null = null,
): number | null {
  if (step === 'test-result') return predictedDigit ?? targetDigit
  return null
}

export function getMnistStoryExperienceRewardSlotLabel(
  filled: boolean,
  _index: number,
  targetDigit: number,
) {
  return filled ? `${targetDigit}` : '?'
}

export function getMnistStoryExperienceDigitFontClass(
  state: MnistStoryExperienceState,
) {
  if (state.step !== 'collect-cards') return 'mnist-story-digit-font-default'

  const sampleIndex = state.currentDigitIndex * state.requiredCount + state.collectedCount
  if (sampleIndex === 0) return 'mnist-story-digit-font-lxgw'

  return DIGIT_FONT_CLASSES[(sampleIndex - 1) % DIGIT_FONT_CLASSES.length]
}

export function getMnistStoryExperienceProgressLabel(
  state: MnistStoryExperienceState,
) {
  if (state.step !== 'collect-cards') return null
  return `${state.targetDigit} ${CARD_LABEL} ${state.collectedCount}/${state.requiredCount}`
}
