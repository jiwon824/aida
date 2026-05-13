import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

const onboardingCss = readFileSync('src/features/story/intro/story-intro.css', 'utf8').replace(/\r\n/g, '\n')

function cssBlock(selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = onboardingCss.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{(?<body>[^}]*)\\}`))

  return match?.groups?.body ?? ''
}

describe('onboarding visual contract', () => {
  it('reserves the shared lower dialogue height before placing story characters', () => {
    const visualBlock = cssBlock('.onboarding-story-visual')
    const actorBlock = cssBlock('.onboarding-bot,\n.onboarding-cappy,\n.onboarding-resident,\n.onboarding-player,\n.onboarding-guide-child')

    expect(visualBlock).toContain('--onboarding-dialogue-safe-bottom: calc(clamp(144px, 20dvh, 176px) + clamp(18px, 3vmin, 28px))')
    expect(actorBlock).toContain('bottom: var(--onboarding-dialogue-safe-bottom)')
  })

  it('keeps entry props above the dialogue-safe area on 1280 by 800 layouts', () => {
    expect(cssBlock('.onboarding-letters')).toContain('bottom: calc(var(--onboarding-dialogue-safe-bottom) + clamp(18px, 3vmin, 32px))')
  })

  it('matches scenario beat placement to the PET, MNIST, and RAG story layouts', () => {
    expect(cssBlock('.onboarding-story-visual.scenario-pet .onboarding-bot-animal')).toContain('left: 63%')
    expect(cssBlock('.onboarding-story-visual.scenario-pet .onboarding-bot-animal')).toContain('width: clamp(138px, 15vw, 210px)')
    expect(cssBlock('.onboarding-story-visual.scenario-pet .resident-nami')).toContain('left: 25%')

    expect(cssBlock('.onboarding-story-visual.scenario-mnist .onboarding-bot-post')).toContain('left: 50%')
    expect(cssBlock('.onboarding-story-visual.scenario-mnist .onboarding-bot-post')).toContain('width: 9%')
    expect(cssBlock('.onboarding-story-visual.scenario-mnist .resident-wonni')).toContain('left: 25%')

    expect(cssBlock('.onboarding-story-visual.scenario-rag .resident-hoho')).toContain('left: 20%')
    expect(cssBlock('.onboarding-story-visual.scenario-rag .onboarding-bot-office')).toContain('left: 35%')
    expect(cssBlock('.onboarding-story-visual.scenario-rag .onboarding-bot-office')).toContain('width: 10%')
  })

  it('crossfades onboarding visual beat layers without extending the beat interval', () => {
    const layerBlock = cssBlock('.onboarding-visual-cut')
    const activeLayerBlock = cssBlock('.onboarding-visual-cut.is-active')

    expect(layerBlock).toContain('opacity: 0')
    expect(layerBlock).toContain('transition: opacity 280ms ease')
    expect(activeLayerBlock).toContain('opacity: 1')
  })

  it('gives the montage narration label a stable visual width', () => {
    const speakerBlock = cssBlock('.onboarding-narration-speaker')

    expect(speakerBlock).toContain('min-width:')
    expect(speakerBlock).toContain('text-align: center')
  })
})
