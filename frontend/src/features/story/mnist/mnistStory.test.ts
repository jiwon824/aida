import { describe, expect, it } from 'vitest'

import {
  getMnistStoryScene,
  getMnistDiscoveryHandwritingPhase,
  isMnistDiscoveryHandwritingScene,
  isMnistMiniChoiceScene,
} from './mnistStory'

describe('MNIST discovery handwriting story mapping', () => {
  it('continues from S132 directly into the handwriting test scene', () => {
    expect(getMnistStoryScene('mnist-s132').nextSceneId).toBe('mnist-s135')
  })

  it('keeps S134 as dialogue-only before showing the handwriting pad on S135', () => {
    expect(getMnistDiscoveryHandwritingPhase('mnist-s134')).toBeNull()
    expect(isMnistDiscoveryHandwritingScene('mnist-s134')).toBe(false)
  })

  it('shows the handwriting test overlay on S135', () => {
    expect(getMnistDiscoveryHandwritingPhase('mnist-s135')).toBe('write-test')
    expect(isMnistDiscoveryHandwritingScene('mnist-s135')).toBe(true)
  })

  it('skips the old AI dialogue scene after the handwriting test result', () => {
    expect(getMnistStoryScene('mnist-s135').nextSceneId).toBe('mnist-s137')
  })

  it('routes the mini choice prompt into the interactive MNIST card choice scene', () => {
    expect(getMnistStoryScene('mnist-s148').nextSceneId).toBe('mnist-mini-choice')
    expect(getMnistStoryScene('mnist-mini-choice').nextSceneId).toBe('mnist-s160')
    expect(isMnistMiniChoiceScene('mnist-mini-choice')).toBe(true)
  })
})
