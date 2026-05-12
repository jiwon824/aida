import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('story skip button placement', () => {
  it('mounts skip actions in onboarding, pet, mnist, and rag story surfaces', () => {
    const prototypePage = readFileSync('src/features/story/pages/StoryPrototypePage.tsx', 'utf8')
    const petIntroPage = readFileSync('src/features/story/pet/pages/intro/PetIntroPage.tsx', 'utf8')
    const petDiscoveryPage = readFileSync('src/features/story/pet/pages/discovery/PetDiscoveryPage.tsx', 'utf8')
    const petCompletePage = readFileSync('src/features/story/pet/pages/complete/PetCompletePage.tsx', 'utf8')
    const petTrainPage = readFileSync('src/features/story/pet/components/PetStoryTrainPage.tsx', 'utf8')

    expect(prototypePage).toContain('StorySkipButton')
    expect(prototypePage).toContain('resolveStorySkipDestination(skipSource, completeLearningScenario)')
    expect(petIntroPage).toContain('StorySkipButton')
    expect(petIntroPage).toContain("resolveStorySkipDestination('PET', completeLearningScenario)")
    expect(petDiscoveryPage).toContain('StorySkipButton')
    expect(petCompletePage).toContain('StorySkipButton')
    expect(petTrainPage).toContain('StorySkipButton')
  })
})
