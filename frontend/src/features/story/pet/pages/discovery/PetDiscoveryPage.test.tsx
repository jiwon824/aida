import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import PetDiscoveryPage from './PetDiscoveryPage'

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
  it('renders S088 as a quiz-focused scene without stage actors or side boards', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <PetDiscoveryPage initialSceneId="S088" />
      </MemoryRouter>,
    )

    expect(html).toContain('pet-discovery-quiz-scene')
    expect(html).toContain('pet-discovery-quiz-visual')
    expect(html).toContain('pet-discovery-quiz-layer')
    expect(html).toContain('유치원 AI가 헷갈린 원인은?')
    expect(html).not.toContain('aria-label="플레이어 위치"')
    expect(html).not.toContain('aria-label="아이 위치"')
    expect(html).not.toContain('aria-label="나미 위치"')
    expect(html).not.toContain('aria-label="유치원 AI 위치"')
    expect(html).not.toContain('train-round1-side-card-popup')
    expect(html).toContain('story-character-portrait')
    expect(html).toContain('원인을 하나 골라보자.')
  })
})
