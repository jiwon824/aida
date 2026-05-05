import { describe, expect, it } from 'vitest'

import {
  advanceMnistStoryExperienceState,
  createInitialMnistStoryExperienceState,
  getMnistStoryExperienceStepContent,
  getNextMnistStoryExperienceStep,
} from './mnistStoryExperience'

describe('mnistStoryExperience', () => {
  it('starts with the story baseline drawing prompt for digit 3', () => {
    expect(createInitialMnistStoryExperienceState()).toEqual({
      step: 'baseline-draw',
      targetDigit: 3,
      collectedCount: 0,
      requiredCount: 3,
    })
  })

  it('moves through the minimal story experience steps in script order', () => {
    expect(getNextMnistStoryExperienceStep('baseline-draw')).toBe('baseline-result')
    expect(getNextMnistStoryExperienceStep('baseline-result')).toBe('collect-cards')
    expect(getNextMnistStoryExperienceStep('collect-cards')).toBe('retest-draw')
    expect(getNextMnistStoryExperienceStep('retest-draw')).toBe('retest-result')
    expect(getNextMnistStoryExperienceStep('retest-result')).toBe('complete')
    expect(getNextMnistStoryExperienceStep('complete')).toBe('complete')
  })

  it('describes the baseline result as digit confusion, not a right-or-wrong verdict', () => {
    expect(getMnistStoryExperienceStepContent('baseline-result')).toMatchObject({
      title: 'AI가 5로 봤어요',
      speaker: '우체국 AI',
    })
  })

  it('fills three digit cards before moving to the retest prompt', () => {
    const collecting = {
      ...createInitialMnistStoryExperienceState(),
      step: 'collect-cards' as const,
    }

    const first = advanceMnistStoryExperienceState(collecting)
    const second = advanceMnistStoryExperienceState(first)
    const third = advanceMnistStoryExperienceState(second)
    const next = advanceMnistStoryExperienceState(third)

    expect([first.collectedCount, second.collectedCount, third.collectedCount]).toEqual([1, 2, 3])
    expect(third.step).toBe('collect-cards')
    expect(next.step).toBe('retest-draw')
  })
})
