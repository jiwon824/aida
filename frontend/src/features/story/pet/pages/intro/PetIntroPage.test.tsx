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

  it('uses the dedicated nami difficulty portrait for intro dialogue instead of the stage sprite asset', () => {
    const sourcePath = resolve(__dirname, 'PetIntroPage.tsx')
    const source = readFileSync(sourcePath, 'utf8')

    expect(source).toContain('import namiDifficultyPortraitSrc from "@/assets/sprites/characters/portraits/nami-difficulty-portrait.webp";')
    expect(source).toContain('return namiDifficultyPortraitSrc;')
  })

  it('keeps a dedicated player image scale override for the pet intro stage', () => {
    const cssPath = resolve(__dirname, '../../css/story-pet.stage.css')
    const css = readFileSync(cssPath, 'utf8')

    expect(css).toContain('.pet-intro-actor.actor-player img')
    expect(css).toContain('transform: scale(0.7);')
    expect(css).toContain('transform-origin: 50% 100%;')
  })

  it('keeps the guide ai stage sprite scaled to the player stage sprite', () => {
    const cssPath = resolve(__dirname, '../../css/story-pet.stage.css')
    const css = readFileSync(cssPath, 'utf8')

    expect(css).toContain('.pet-intro-actor.actor-ai img')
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

  it('keeps intro, discovery, and complete player positions aligned with the shared intro player anchor', () => {
    const introCssPath = resolve(__dirname, '../../css/story-pet.intro.css')
    const introCss = readFileSync(introCssPath, 'utf8')
    const discoveryCssPath = resolve(__dirname, '../../css/story-pet.discovery.css')
    const discoveryCss = readFileSync(discoveryCssPath, 'utf8')
    const completeCssPath = resolve(__dirname, '../../css/story-pet.complete.css')
    const completeCss = readFileSync(completeCssPath, 'utf8')

    expect(introCss).toContain('.pet-stage-fixed .train-round1-player {')
    expect(introCss).toContain('left: calc(13% - 50px);')
    expect(introCss).toContain('bottom: 49%;')
    expect(introCss).toContain('top: auto;')
    expect(discoveryCss).toContain('.pet-discovery-player {')
    expect(discoveryCss).toContain('left: calc(13% - 50px);')
    expect(discoveryCss).toContain('bottom: 45%;')
    expect(completeCss).toContain('.pet-train2-complete-player {')
    expect(completeCss).toContain('left: calc(13% - 50px);')
    expect(completeCss).toContain('bottom: 45%;')
  })

  it('raises the train round one actors above the larger dialogue panel', () => {
    const introCssPath = resolve(__dirname, '../../css/story-pet.intro.css')
    const introCss = readFileSync(introCssPath, 'utf8')

    expect(introCss).toContain('.train-round1-ai {')
    expect(introCss).toContain('top: calc(30% + 20px);')
    expect(introCss).toContain('.pet-train-round1-scene .story-character-portrait {')
    expect(introCss).toContain('top: clamp(-170px, calc(-8dvh - 86px), -140px);')
  })
})
