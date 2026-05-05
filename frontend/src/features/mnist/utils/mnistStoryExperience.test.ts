import { describe, expect, it } from 'vitest'

import {
  advanceMnistStoryExperienceState,
  createInitialMnistStoryExperienceState,
  getMnistStoryExperienceProgressLabel,
  getMnistStoryExperienceRewardSlotLabel,
  getMnistStoryExperienceStepContent,
  getMnistStoryExperienceVerdict,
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

  it('keeps the baseline result from explaining the story dialogue in the mission area', () => {
    expect(getMnistStoryExperienceStepContent('baseline-result')).toMatchObject({
      missionTitle: '',
      missionHint: '',
      actionLabel: '다음',
    })
  })

  it('keeps the retest result as a simple next action', () => {
    expect(getMnistStoryExperienceStepContent('retest-result')).toMatchObject({
      missionTitle: '',
      missionHint: '',
      actionLabel: '다음',
    })
  })

  it('keeps the first drawing mission short and action-focused', () => {
    expect(getMnistStoryExperienceStepContent('baseline-draw')).toMatchObject({
      missionTitle: '',
      missionHint: '',
      actionLabel: 'AI에게 보여주기',
    })
  })

  it('does not repeat the target number in the retest mission copy', () => {
    expect(getMnistStoryExperienceStepContent('retest-draw')).toMatchObject({
      missionTitle: '',
      missionHint: '',
      actionLabel: '다시 확인하기',
    })
  })

  it('returns the misread digit as verdict at baseline result', () => {
    expect(getMnistStoryExperienceVerdict('baseline-result', 3)).toBe(5)
  })

  it('returns the target digit as verdict at retest result', () => {
    expect(getMnistStoryExperienceVerdict('retest-result', 3)).toBe(3)
  })

  it('returns no verdict outside of result steps', () => {
    expect(getMnistStoryExperienceVerdict('baseline-draw', 3)).toBeNull()
    expect(getMnistStoryExperienceVerdict('collect-cards', 3)).toBeNull()
    expect(getMnistStoryExperienceVerdict('retest-draw', 3)).toBeNull()
    expect(getMnistStoryExperienceVerdict('complete', 3)).toBeNull()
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

  it('frames collection as digit example cards for the AI to learn from', () => {
    expect(getMnistStoryExperienceStepContent('collect-cards')).toMatchObject({
      missionTitle: '3 손글씨 카드 만들기',
      missionHint: 'AI가 다시 배울 수 있게 3을 세 번 써요',
      actionLabel: '카드 저장하기',
    })
  })

  it('labels reward slots as empty card spaces or collected digit cards', () => {
    expect(getMnistStoryExperienceRewardSlotLabel(false, 0, 3)).toBe('빈 카드 1')
    expect(getMnistStoryExperienceRewardSlotLabel(true, 1, 3)).toBe('3 카드')
  })

  it('shows collection progress only while gathering cards', () => {
    expect(
      getMnistStoryExperienceProgressLabel({
        ...createInitialMnistStoryExperienceState(),
        step: 'collect-cards',
        collectedCount: 2,
      }),
    ).toBe('카드 2/3')
    expect(getMnistStoryExperienceProgressLabel(createInitialMnistStoryExperienceState())).toBeNull()
  })
})
