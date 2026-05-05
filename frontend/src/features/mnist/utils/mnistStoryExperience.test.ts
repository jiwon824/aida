import { describe, expect, it } from 'vitest'

import {
  createInitialMnistStoryExperienceState,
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
})
