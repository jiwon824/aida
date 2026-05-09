import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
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

  it('keeps a dedicated player image scale override for the pet intro stage', () => {
    const cssPath = resolve(__dirname, '../../css/story-pet.stage.css')
    const css = readFileSync(cssPath, 'utf8')

    expect(css).toContain('.pet-intro-actor.actor-player img')
    expect(css).toContain('transform: scale(0.7);')
    expect(css).toContain('transform-origin: 50% 100%;')
  })

  it('renders the player above the guide ai in the pet intro stage', () => {
    const cssPath = resolve(__dirname, '../../css/story-pet.stage.css')
    const css = readFileSync(cssPath, 'utf8')

    expect(css).toContain('.pet-intro-actor.actor-player {')
    expect(css).toContain('z-index: 2;')
    expect(css).toContain('.pet-intro-actor.actor-ai {')
    expect(css).toContain('z-index: 1;')
  })
})
