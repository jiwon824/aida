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

  it('mounts home actions in story surfaces without completing scenarios', () => {
    const prototypePage = readFileSync('src/features/story/pages/StoryPrototypePage.tsx', 'utf8')
    const petIntroPage = readFileSync('src/features/story/pet/pages/intro/PetIntroPage.tsx', 'utf8')
    const petDiscoveryPage = readFileSync('src/features/story/pet/pages/discovery/PetDiscoveryPage.tsx', 'utf8')
    const petCompletePage = readFileSync('src/features/story/pet/pages/complete/PetCompletePage.tsx', 'utf8')
    const petTrainReadyPage = readFileSync('src/features/story/pet/pages/intro/PetTrainReadyPage.tsx', 'utf8')
    const petTrainPage = readFileSync('src/features/story/pet/components/PetStoryTrainPage.tsx', 'utf8')

    expect(prototypePage).toContain('StoryHomeButton')
    expect(petIntroPage).toContain('StoryHomeButton')
    expect(petDiscoveryPage).toContain('StoryHomeButton')
    expect(petCompletePage).toContain('StoryHomeButton')
    expect(petTrainReadyPage).toContain('StoryHomeButton')
    expect(petTrainPage).toContain('StoryHomeButton')
  })

  it('uses the shared experience home button style for story home actions', () => {
    const storyHomeButton = readFileSync('src/features/story/shared/components/StoryHomeButton.tsx', 'utf8')
    const storyCss = readFileSync('src/features/story/shared/story.css', 'utf8')

    expect(storyHomeButton).toContain('experience-home-button')
    expect(storyHomeButton).toContain("navigate('/home')")
    expect(storyCss).not.toContain('story-home-action')
  })
})
