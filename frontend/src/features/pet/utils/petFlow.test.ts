import { describe, expect, it } from 'vitest'

import {
  PET_FLOW_STEPS,
  PET_STAGE_PANEL_STEPS,
  canGoBackFromStage,
  getStageIndex,
  getStagePanelIndex,
  getStagePanelState,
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

  it('uses a 3-panel progress display after the intro screen', () => {
    expect(PET_STAGE_PANEL_STEPS.map((step) => step.shortLabel)).toEqual(['라벨링', '학습', '결과'])
    expect(getStagePanelIndex('intro')).toBe(-1)
    expect(getStagePanelIndex('labeling-1')).toBe(0)
    expect(getStagePanelIndex('training-1')).toBe(1)
    expect(getStagePanelIndex('reflect-1')).toBe(2)
    expect(getStagePanelIndex('labeling-2')).toBe(0)
  })

  it('switches the 3-panel display from orange round one to green round two progress', () => {
    expect(getStagePanelState('labeling-1', 0)).toBe('now')
    expect(getStagePanelState('labeling-1', 1)).toBe('todo')
    expect(getStagePanelState('training-1', 0)).toBe('now')
    expect(getStagePanelState('training-1', 1)).toBe('now')
    expect(getStagePanelState('reflect-1', 0)).toBe('now')
    expect(getStagePanelState('reflect-1', 1)).toBe('now')
    expect(getStagePanelState('reflect-1', 2)).toBe('now')
    expect(getStagePanelState('labeling-2', 0)).toBe('done')
    expect(getStagePanelState('labeling-2', 1)).toBe('now')
    expect(getStagePanelState('labeling-2', 2)).toBe('now')
    expect(getStagePanelState('training-2', 0)).toBe('done')
    expect(getStagePanelState('training-2', 1)).toBe('done')
    expect(getStagePanelState('training-2', 2)).toBe('now')
    expect(getStagePanelState('reflect-2', 2)).toBe('done')
  })
})