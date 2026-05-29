import { describe, expect, it } from 'vitest'

import {
  ONBOARDING_STORY_SCENES,
  getInitialOnboardingStoryScene,
  getOnboardingRegistrationStep,
  getNextOnboardingStorySceneId,
  getPreviousOnboardingStorySceneId,
} from './onboardingStory'

describe('onboardingStory', () => {
  it('uses the script intro range as the onboarding story scope', () => {
    expect(ONBOARDING_STORY_SCENES).toHaveLength(61)
    expect(getInitialOnboardingStoryScene().sourceId).toBe('S001')
    expect(ONBOARDING_STORY_SCENES.at(-1)?.sourceId).toBe('S060')
  })

  it('keeps the original script scene kinds needed by the story shell', () => {
    const sceneKinds = new Set(ONBOARDING_STORY_SCENES.map((scene) => scene.kind))

    expect(sceneKinds).toEqual(new Set(['stage', 'dialogue', 'ui', 'interaction']))
  })

  it('marks script UI and interaction beats as placeholders instead of minigame implementations', () => {
    const placeholders = ONBOARDING_STORY_SCENES.filter((scene) =>
      ['ui', 'interaction'].includes(scene.kind),
    )

    expect(placeholders.map((scene) => scene.sourceId)).toEqual(['S011', 'S029', 'S031', 'S032', 'S035', 'S036'])
    expect(
      placeholders
        .filter((scene) => scene.id !== 'onboarding-s011-character')
        .every((scene) => scene.placeholder),
    ).toBe(true)
  })

  it('links the onboarding scenes while skipping asset-only stage beats in playback', () => {
    expect(getNextOnboardingStorySceneId('onboarding-s001')).toBe('onboarding-s002')
    expect(getNextOnboardingStorySceneId('onboarding-s002')).toBe('onboarding-s004')
    expect(getNextOnboardingStorySceneId('onboarding-s006')).toBe('onboarding-s011')
    expect(getNextOnboardingStorySceneId('onboarding-s013')).toBe('onboarding-s015')
    expect(getNextOnboardingStorySceneId('onboarding-s035')).toBe('onboarding-s037')
    expect(getNextOnboardingStorySceneId('onboarding-s060')).toBeNull()
    expect(getPreviousOnboardingStorySceneId('onboarding-s002')).toBeNull()
    expect(getPreviousOnboardingStorySceneId('onboarding-s011')).toBe('onboarding-s006')
    expect(getPreviousOnboardingStorySceneId('onboarding-s004')).toBe('onboarding-s002')
    expect(getPreviousOnboardingStorySceneId('onboarding-s001')).toBeNull()
  })

  it('maps story registration beats to signup input steps', () => {
    expect(getOnboardingRegistrationStep('onboarding-s011-character')).toBe('character')
    expect(getOnboardingRegistrationStep('onboarding-s029')).toBe('nickname')
    expect(getOnboardingRegistrationStep('onboarding-s031')).toBeNull()
    expect(getOnboardingRegistrationStep('onboarding-s035')).toBe('password')
    expect(getOnboardingRegistrationStep('onboarding-s036')).toBeNull()
    expect(getOnboardingRegistrationStep('onboarding-s038')).toBe('preference')
    expect(getOnboardingRegistrationStep('onboarding-s030')).toBeNull()
  })
})
