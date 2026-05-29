import { describe, expect, it } from 'vitest'

import { ONBOARDING_STORY_SCENES } from '../data/onboardingStory'
import {
  ONBOARDING_VISUAL_BEAT_AUTO_ADVANCE_MS,
  ONBOARDING_RESIDENTS_TRUSTED_AI_NARRATION,
  getOnboardingVisualBeatSourceIds,
  getOnboardingVisualBeatNarration,
  getOnboardingVisualBeatStepCount,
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

  it('keeps the strange AI narration in the lower subtitle area for scenario beats', () => {
    const narration = '그런데 어느 날부터… AI 친구들의 말이 자꾸 이상해지기 시작했어.'

    expect(getOnboardingVisualBeatNarration(scene('S006'))).toBe(narration)
    expect(getOnboardingVisualBeatNarration(scene('S007'))).toBe(narration)
    expect(getOnboardingVisualBeatNarration(scene('S008'))).toBe(narration)
    expect(getOnboardingVisualBeatNarration(scene('S006'), 3)).toBe(
      ONBOARDING_RESIDENTS_TRUSTED_AI_NARRATION,
    )
    expect(getOnboardingVisualBeatNarration(scene('S012'))).toBeNull()
  })

  it('groups the three strange AI examples and the resident consequence under the first narration beat', () => {
    expect(getOnboardingVisualBeatSourceIds(scene('S006'))).toEqual(['S006', 'S007', 'S008'])
    expect(getOnboardingVisualBeatSourceIds(scene('S007'))).toEqual([])
    expect(getOnboardingVisualBeatStepCount(scene('S006'))).toBe(4)
    expect(ONBOARDING_VISUAL_BEAT_AUTO_ADVANCE_MS).toBe(1400)
  })

  it('keeps the player visible after Cappy first appears', () => {
    const firstAppearanceLayout = getOnboardingVisualLayout(scene('S012'))
    const dialogueLayout = getOnboardingVisualLayout(scene('S013'))
    const laterLayout = getOnboardingVisualLayout(scene('S020'))

    expect(getOnboardingVisualLayout(scene('S003')).showPlayer).toBe(false)
    expect(getOnboardingVisualLayout(scene('S006')).showPlayer).toBe(false)
    expect(getOnboardingVisualLayout(scene('S007')).showPlayer).toBe(false)
    expect(getOnboardingVisualLayout(scene('S008')).showPlayer).toBe(false)
    expect(shouldRenderOnboardingSceneAsVisualBeat(scene('S013'))).toBe(false)
    expect(firstAppearanceLayout.cappy).toBe('run')
    expect(firstAppearanceLayout.showPlayer).toBe(true)
    expect(dialogueLayout.cappy).toBe('alert')
    expect(dialogueLayout.showPlayer).toBe(true)
    expect(dialogueLayout.speechBubbles).toHaveLength(0)
    expect(laterLayout.showPlayer).toBe(true)
  })

  it('moves the first registration guide scenes to the town gate layout', () => {
    const layout = getOnboardingVisualLayout(scene('S020'))

    expect(layout.place).toBe('registration')
    expect(layout.cappy).toBe('idle')
  })

  it('shows the guide child in the visual area once Ai enters', () => {
    expect(getOnboardingVisualLayout(scene('S049')).showGuideChild).toBe(false)
    expect(getOnboardingVisualLayout(scene('S050')).showGuideChild).toBe(true)
    expect(getOnboardingVisualLayout(scene('S050')).cappy).toBe('none')
    expect(getOnboardingVisualLayout(scene('S051')).showGuideChild).toBe(true)
    expect(getOnboardingVisualLayout(scene('S051')).cappy).toBe('none')
  })
})
