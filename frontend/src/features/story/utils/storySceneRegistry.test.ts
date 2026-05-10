import { describe, expect, it } from 'vitest'

import {
  getInitialSceneIdForScenario,
  getNextSceneIdForScenario,
  getPreviousSceneIdForScenario,
} from './storySceneRegistry'

describe('storySceneRegistry', () => {
  it('starts RAG from the intro phase by default', () => {
    expect(getInitialSceneIdForScenario('RAG')).toBe('rag-s191')
  })

  it('can start RAG from the complete phase after the gameplay handoff', () => {
    expect(getInitialSceneIdForScenario('RAG', 'complete')).toBe('rag-s245')
  })

  it('keeps onboarding users on the onboarding script', () => {
    expect(getInitialSceneIdForScenario('PET')).toBe('onboarding-s001')
  })

  it('starts MNIST from the post office story scene before the interaction', () => {
    expect(getInitialSceneIdForScenario('MNIST')).toBe('mnist-s127')
  })

  it('skips non-interactive onboarding stage beats when moving between dialogue scenes', () => {
    expect(getNextSceneIdForScenario('PET', 'onboarding-s002')).toBe('onboarding-s004')
    expect(getNextSceneIdForScenario('PET', 'onboarding-s043')).toBe('onboarding-s045')
    expect(getNextSceneIdForScenario('PET', 'onboarding-s047')).toBe('onboarding-s049')
    expect(getPreviousSceneIdForScenario('PET', 'onboarding-s045')).toBe('onboarding-s043')
  })
})
