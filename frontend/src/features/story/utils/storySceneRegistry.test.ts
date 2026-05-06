import { describe, expect, it } from 'vitest'

import { getInitialSceneIdForScenario } from './storySceneRegistry'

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
})
