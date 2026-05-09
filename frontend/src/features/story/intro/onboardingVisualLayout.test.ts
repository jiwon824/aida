import { describe, expect, it } from 'vitest'

import { ONBOARDING_STORY_SCENES } from '../data/onboardingStory'
import {
  getOnboardingVisualLayout,
  shouldRenderOnboardingSceneAsVisualBeat,
} from './onboardingVisualLayout'

function scene(sourceId: string) {
  const found = ONBOARDING_STORY_SCENES.find((item) => item.sourceId === sourceId)
  if (!found) throw new Error(`Missing scene ${sourceId}`)
  return found
}

describe('onboardingVisualLayout', () => {
  it('maps the opening montage to bright, muted, and grey town states', () => {
    expect(getOnboardingVisualLayout(scene('S001')).tone).toBe('bright')
    expect(getOnboardingVisualLayout(scene('S003')).tone).toBe('fading')
    expect(getOnboardingVisualLayout(scene('S009')).tone).toBe('grey')
  })

  it('maps each wrong-answer beat to its own scenario scene and resident', () => {
    expect(getOnboardingVisualLayout(scene('S006'))).toMatchObject({
      place: 'animal-shelter',
      scenario: 'pet',
      resident: 'nami',
    })
    expect(getOnboardingVisualLayout(scene('S007'))).toMatchObject({
      place: 'post-office',
      scenario: 'mnist',
      resident: 'wonni',
    })
    expect(getOnboardingVisualLayout(scene('S008'))).toMatchObject({
      place: 'town-office',
      scenario: 'rag',
      resident: 'hoho',
    })
  })

  it('renders small AI and resident beats as in-scene speech bubbles instead of dialogue panels', () => {
    const layout = getOnboardingVisualLayout(scene('S007'))

    expect(shouldRenderOnboardingSceneAsVisualBeat(scene('S007'))).toBe(true)
    expect(layout.speechBubbles).toContainEqual(
      expect.objectContaining({
        id: 'wrong-address-resident',
        anchor: 'resident',
      }),
    )
  })

  it('keeps Cappy dialogue in the shared dialogue panel while showing Cappy in the scene', () => {
    const layout = getOnboardingVisualLayout(scene('S013'))

    expect(shouldRenderOnboardingSceneAsVisualBeat(scene('S013'))).toBe(false)
    expect(layout.cappy).toBe('alert')
    expect(layout.speechBubbles).toHaveLength(0)
  })

  it('moves the first registration guide scenes to the town gate layout', () => {
    const layout = getOnboardingVisualLayout(scene('S020'))

    expect(layout.place).toBe('registration')
    expect(layout.cappy).toBe('idle')
  })
})
