import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import PetDiscoveryPage from './PetDiscoveryPage'

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: null,
  }),
}))

vi.mock('@/features/story/pet/state/petStorySessionStore', () => ({
  usePetStorySession: () => ({
    isInitializing: false,
    biasedData: [{ id: 'biased' }],
    diverseData: [{ id: 'diverse' }],
    testData: [{ id: 'test' }],
    round1Results: [{ id: 'round1' }],
    round2Results: [],
  }),
}))

describe('PetDiscoveryPage', () => {
  it('renders S088 as a quiz-focused scene without stage actors or the shared dialogue panel', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <PetDiscoveryPage initialSceneId="S088" />
      </MemoryRouter>,
    )

    expect(html).toContain('pet-discovery-quiz-scene')
    expect(html).toContain('pet-discovery-quiz-visual')
    expect(html).toContain('pet-discovery-quiz-layer')
    expect(html).toContain('pet-discovery-choice-badge')
    expect(html).toContain('pet-discovery-choice-copy')
    expect(html).toContain('pet-discovery-quiz-guide')
    expect(html).toContain('pet-discovery-quiz-guide-portrait')
    expect(html).toContain('pet-discovery-quiz-bubble')
    expect(html).toContain('pet-discovery-quiz-bubble-text')
    expect(html).toContain('원인을 하나 골라보자.')
    expect(html).toContain('>1<')
    expect(html).toContain('>2<')
    expect(html).toContain('>3<')
    expect(html).not.toContain('aria-label="플레이어 위치"')
    expect(html).not.toContain('aria-label="아이 위치"')
    expect(html).not.toContain('aria-label="나미 위치"')
    expect(html).not.toContain('aria-label="유치원 AI 위치"')
    expect(html).not.toContain('train-round1-side-card-popup')
    expect(html).not.toContain('story-scene-dialogue-panel')
    expect(html).not.toContain('story-character-portrait')
  })

  it('keeps the shared dialogue panel for non-quiz discovery scenes', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <PetDiscoveryPage initialSceneId="S087" />
      </MemoryRouter>,
    )

    expect(html).toContain('story-scene-dialogue-panel')
    expect(html).not.toContain('pet-discovery-quiz-bubble')
    expect(html).toContain('story-character-portrait')
  })
})
