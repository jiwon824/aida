import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { ONBOARDING_STORY_SCENES } from '../../data/onboardingStory'
import OnboardingStoryVisual from './OnboardingStoryVisual'

function scene(sourceId: string) {
  const found = ONBOARDING_STORY_SCENES.find((item) => item.sourceId === sourceId)
  if (!found) throw new Error(`Missing scene ${sourceId}`)
  return found
}

describe('OnboardingStoryVisual', () => {
  it('renders the opening town state for the first onboarding scene', () => {
    const html = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S001')} />)

    expect(html).toContain('onboarding-story-visual')
    expect(html).toContain('place-town')
    expect(html).toContain('tone-bright')
  })

  it('renders minor beats as speech bubbles inside the visual area', () => {
    const html = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S007')} />)

    expect(html).toContain('onboarding-speech-bubble')
    expect(html).toContain('이 편지는 1번지로 갑니다!')
    expect(html).toContain('아니, 7번지인데요!')
  })

  it('renders Cappy and letter props for the entry sequence', () => {
    const html = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S012')} />)

    expect(html).toContain('onboarding-cappy')
    expect(html).toContain('onboarding-letter letter-1')
  })
})
