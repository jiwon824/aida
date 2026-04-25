import { describe, expect, it } from 'vitest'

import {
  PET_FLOW_STEPS,
  canGoBackFromStage,
  getStageIndex,
  getPreviousStage,
  getStageStatusText,
} from './petFlow'

describe('petFlow', () => {
  it('defines the requested 7-screen sequence in order', () => {
    expect(PET_FLOW_STEPS.map((step) => step.id)).toEqual([
      'intro',
      'labeling-1',
      'training-1',
      'reflect-1',
      'labeling-2',
      'training-2',
      'reflect-2',
    ])
  })

  it('returns human-readable status text for training and reflection screens', () => {
    expect(getStageStatusText('training-1')).toContain('1차')
    expect(getStageStatusText('reflect-2')).toContain('최종')
  })

  it('allows going back only between major user-visible screens', () => {
    expect(canGoBackFromStage('intro')).toBe(false)
    expect(canGoBackFromStage('labeling-1')).toBe(true)
    expect(canGoBackFromStage('training-1')).toBe(false)
    expect(canGoBackFromStage('reflect-2')).toBe(true)
  })

  it('maps each user-visible screen to the intended previous stage', () => {
    expect(getPreviousStage('labeling-1')).toBe('intro')
    expect(getPreviousStage('reflect-1')).toBe('intro')
    expect(getPreviousStage('labeling-2')).toBe('reflect-1')
    expect(getPreviousStage('reflect-2')).toBe('reflect-1')
  })

  it('maps each screen to its stage-bar index', () => {
    expect(getStageIndex('intro')).toBe(0)
    expect(getStageIndex('reflect-1')).toBe(3)
    expect(getStageIndex('reflect-2')).toBe(6)
  })
})