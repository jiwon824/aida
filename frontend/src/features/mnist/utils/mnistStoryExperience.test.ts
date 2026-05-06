import { describe, expect, it } from 'vitest'

import {
  advanceMnistStoryExperienceState,
  createInitialMnistStoryExperienceState,
  createMnistStoryExperienceTestDigits,
  getMnistStoryExperienceProgressLabel,
  getMnistStoryExperienceDigitFontClass,
  getMnistStoryExperienceRewardSlotLabel,
  getMnistStoryExperienceStepContent,
  getMnistStoryExperienceVerdict,
  getNextMnistStoryExperienceStep,
} from './mnistStoryExperience'

const CARD_SAVE_LABEL = '\uCE74\uB4DC \uC800\uC7A5\uD558\uAE30'
const AI_TRAIN_LABEL = 'AI \uD559\uC2B5 \uC2DC\uC791'
const AI_SHOW_LABEL = 'AI\uC5D0\uAC8C \uBCF4\uC5EC\uC8FC\uAE30'
const NEXT_LABEL = '\uB2E4\uC74C'

describe('mnistStoryExperience', () => {
  it('starts by collecting three cards for digit 0', () => {
    const state = createInitialMnistStoryExperienceState()

    expect(state).toMatchObject({
      step: 'collect-cards',
      targetDigit: 0,
      collectedCount: 0,
      requiredCount: 3,
      currentDigitIndex: 0,
      predictedDigit: null,
      testDigits: expect.arrayContaining([3]),
      testIndex: 0,
    })
    expect(state.testDigits).toHaveLength(3)
  })

  it('moves through collection and final test steps in story order', () => {
    expect(getNextMnistStoryExperienceStep('collect-cards')).toBe('ready-to-train')
    expect(getNextMnistStoryExperienceStep('ready-to-train')).toBe('augmenting')
    expect(getNextMnistStoryExperienceStep('augmenting')).toBe('test-draw')
    expect(getNextMnistStoryExperienceStep('test-draw')).toBe('test-result')
    expect(getNextMnistStoryExperienceStep('test-result')).toBe('complete')
    expect(getNextMnistStoryExperienceStep('complete')).toBe('complete')
  })

  it('keeps the final test result as a simple next action', () => {
    expect(getMnistStoryExperienceStepContent('test-result')).toMatchObject({
      missionTitle: '',
      missionHint: '',
      actionLabel: NEXT_LABEL,
    })
  })

  it('keeps the final test drawing mission action-focused', () => {
    expect(getMnistStoryExperienceStepContent('test-draw')).toMatchObject({
      missionTitle: '',
      missionHint: '',
      actionLabel: AI_SHOW_LABEL,
    })
  })

  it('returns the target digit as verdict at final test result', () => {
    expect(getMnistStoryExperienceVerdict('test-result', 3, 7)).toBe(7)
  })

  it('returns no verdict outside of result steps', () => {
    expect(getMnistStoryExperienceVerdict('collect-cards', 3, null)).toBeNull()
    expect(getMnistStoryExperienceVerdict('ready-to-train', 3, null)).toBeNull()
    expect(getMnistStoryExperienceVerdict('augmenting', 3, null)).toBeNull()
    expect(getMnistStoryExperienceVerdict('test-draw', 3, null)).toBeNull()
    expect(getMnistStoryExperienceVerdict('complete', 3, null)).toBeNull()
  })

  it('collects three cards for each digit before moving to the next digit', () => {
    const collecting = createInitialMnistStoryExperienceState()

    const first = advanceMnistStoryExperienceState(collecting)
    const second = advanceMnistStoryExperienceState(first)
    const third = advanceMnistStoryExperienceState(second)
    const nextDigit = advanceMnistStoryExperienceState(third)

    expect([first.collectedCount, second.collectedCount]).toEqual([1, 2])
    expect(third.step).toBe('collect-cards')
    expect(third.targetDigit).toBe(0)
    expect(third.currentDigitIndex).toBe(0)
    expect(third.collectedCount).toBe(3)
    expect(nextDigit.step).toBe('collect-cards')
    expect(nextDigit.targetDigit).toBe(1)
    expect(nextDigit.currentDigitIndex).toBe(1)
    expect(nextDigit.collectedCount).toBe(0)
  })

  it('waits for the learner to start AI training after collecting all ten digits three times', () => {
    let state = createInitialMnistStoryExperienceState()

    for (let count = 0; count < 40; count += 1) {
      state = advanceMnistStoryExperienceState(state)
    }

    expect(state.step).toBe('ready-to-train')
    expect(state.testIndex).toBe(0)
  })

  it('starts augmentation after the learner confirms AI training', () => {
    const state = advanceMnistStoryExperienceState({
      ...createInitialMnistStoryExperienceState(),
      step: 'ready-to-train',
    })

    expect(state.step).toBe('augmenting')
  })

  it('moves from augmentation into the first final test digit', () => {
    const state = advanceMnistStoryExperienceState({
      ...createInitialMnistStoryExperienceState(),
      step: 'augmenting',
    })

    expect(state.step).toBe('test-draw')
    expect(state.targetDigit).toBe(3)
    expect(state.testIndex).toBe(0)
  })

  it('frames collection as digit example cards for the AI to learn from', () => {
    expect(getMnistStoryExperienceStepContent('collect-cards')).toMatchObject({
      missionTitle: '',
      missionHint: '',
      actionLabel: CARD_SAVE_LABEL,
    })
  })

  it('frames the training confirmation as a clear AI learning action', () => {
    expect(getMnistStoryExperienceStepContent('ready-to-train')).toMatchObject({
      missionTitle: '',
      missionHint: '',
      actionLabel: AI_TRAIN_LABEL,
    })
  })

  it('marks empty card slots as unknown until the target digit card is saved', () => {
    expect(getMnistStoryExperienceRewardSlotLabel(false, 0, 3)).toBe('?')
    expect(getMnistStoryExperienceRewardSlotLabel(true, 1, 3)).toBe('3')
  })

  it('shows collection progress only while gathering cards', () => {
    expect(
      getMnistStoryExperienceProgressLabel({
        ...createInitialMnistStoryExperienceState(),
        step: 'collect-cards',
        collectedCount: 2,
      }),
    ).toBe('0 \uCE74\uB4DC 2/3')
    expect(
      getMnistStoryExperienceProgressLabel({
        ...createInitialMnistStoryExperienceState(),
        step: 'test-draw',
      }),
    ).toBeNull()
  })

  it('uses LXGW only for the first digit 0 sample and rotates handwriting fonts after it', () => {
    const initialState = createInitialMnistStoryExperienceState()
    const secondZeroSample = advanceMnistStoryExperienceState(initialState)
    const digitOneFirstSample = advanceMnistStoryExperienceState(
      advanceMnistStoryExperienceState(secondZeroSample),
    )

    expect(getMnistStoryExperienceDigitFontClass(initialState)).toBe(
      'mnist-story-digit-font-lxgw',
    )
    expect(getMnistStoryExperienceDigitFontClass(secondZeroSample)).toBe(
      'mnist-story-digit-font-ongleip',
    )
    expect(getMnistStoryExperienceDigitFontClass(digitOneFirstSample)).toBe(
      'mnist-story-digit-font-school-wing',
    )
  })

  it('creates a digit 3 test followed by two extra random digits without duplicates', () => {
    expect(createMnistStoryExperienceTestDigits(() => 0.99)).toEqual([3, 9, 8])
  })

  it('runs the digit 3 test followed by two extra test digits', () => {
    let state = createInitialMnistStoryExperienceState()

    for (let count = 0; count < 40; count += 1) {
      state = advanceMnistStoryExperienceState(state)
    }

    expect(state.testDigits).toHaveLength(3)
    expect(state.testDigits[0]).toBe(3)

    const firstResult = advanceMnistStoryExperienceState({ ...state, step: 'test-result' })
    expect(firstResult.step).toBe('test-draw')
    expect(firstResult.targetDigit).toBe(state.testDigits[1])
    expect(firstResult.testIndex).toBe(1)

    const secondResult = advanceMnistStoryExperienceState({ ...firstResult, step: 'test-result' })
    expect(secondResult.step).toBe('test-draw')
    expect(secondResult.targetDigit).toBe(state.testDigits[2])
    expect(secondResult.testIndex).toBe(2)

    const complete = advanceMnistStoryExperienceState({ ...secondResult, step: 'test-result' })
    expect(complete.step).toBe('complete')
  })

  it('stores the actual predicted digit when moving from final test draw to result', () => {
    const testing = {
      ...createInitialMnistStoryExperienceState(),
      step: 'test-draw' as const,
      targetDigit: 3,
    }

    const result = advanceMnistStoryExperienceState(testing, { predictedDigit: 5 })

    expect(result.step).toBe('test-result')
    expect(result.predictedDigit).toBe(5)
    expect(getMnistStoryExperienceVerdict(result.step, result.targetDigit, result.predictedDigit)).toBe(5)
  })
})
