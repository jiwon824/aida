import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import PetIntroPage from './PetIntroPage'

vi.mock('react-router-dom', () => ({
  useNavigate: () => vi.fn(),
}))

vi.mock('@/features/story/pet/state/petStorySessionStore', () => ({
  usePetStorySession: () => ({
    lastError: null,
  }),
  usePetStorySessionDispatch: () => vi.fn(),
}))

describe('PetIntroPage', () => {
  it('uses the player idle sprite for the S061 to S066 intro stage player actor', () => {
    const html = renderToStaticMarkup(<PetIntroPage />)

    expect(html).toContain('/src/assets/sprites/characters/player/player_idle_1.webp')
    expect(html).not.toContain('/src/assets/sprites/story/rag/player_idle_1.webp')
    expect(html).not.toContain('temp_user.webp')
  })
})
