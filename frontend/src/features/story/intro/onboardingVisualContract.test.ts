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

  it('keeps the entry player and Cappy clear of the dialogue panel', () => {
    expect(cssBlock('.onboarding-player')).toContain('bottom: calc(var(--onboarding-dialogue-safe-bottom) + clamp(16px, 2.8vmin, 34px))')
    expect(cssBlock('.onboarding-player')).toContain('width: clamp(132px, 11.6vw, 176px)')
    expect(cssBlock('.onboarding-player')).toContain('height: clamp(166px, 14.8vw, 226px)')
    expect(cssBlock('.onboarding-player')).toContain('z-index: 3')
    expect(cssBlock('.onboarding-player')).toContain('transform: scaleX(-1)')
    expect(cssBlock('.onboarding-player img')).toContain('height: 100%')
    expect(cssBlock('.onboarding-player img')).toContain('max-width: 100%')
    expect(cssBlock('.onboarding-player-animated img')).toContain('animation: onboarding-player-stage-bob 1600ms ease-in-out infinite')
    expect(cssBlock('.onboarding-player-cappy-welcome')).toContain('left: 57%')
    expect(cssBlock('.onboarding-player-cappy-welcome')).toContain('width: clamp(132px, 11.6vw, 176px)')
    expect(cssBlock('.onboarding-player-cappy-welcome')).toContain('height: clamp(166px, 14.8vw, 226px)')
    expect(cssBlock('.onboarding-player-cappy-welcome')).toContain('z-index: 4')
    expect(cssBlock('.onboarding-player-guide-facing')).toContain('left: 42%')
    expect(cssBlock('.onboarding-player-guide-facing')).toContain('bottom: calc(var(--onboarding-dialogue-safe-bottom) + clamp(14px, 2.4vmin, 32px))')
    expect(cssBlock('.onboarding-player-guide-facing')).toContain('width: clamp(176px, 15vw, 238px)')
    expect(cssBlock('.onboarding-player-guide-facing')).toContain('height: clamp(220px, 19vw, 306px)')
    expect(cssBlock('.onboarding-player-guide-facing')).toContain('transform: none')
    expect(cssBlock('.onboarding-guide-child-facing-player')).toContain('right: 18%')
    expect(cssBlock('.onboarding-guide-child-facing-player')).toContain('bottom: calc(var(--onboarding-dialogue-safe-bottom) + clamp(14px, 2.4vmin, 32px))')
    expect(cssBlock('.onboarding-guide-child-facing-player')).toContain('width: clamp(176px, 15vw, 238px)')
    expect(cssBlock('.onboarding-guide-child-image')).toContain('transform: scaleX(-1)')
    expect(cssBlock('.onboarding-guide-child-pointing-image')).toContain('transform: scaleX(-1)')
    expect(cssBlock('.onboarding-guide-child-walk-in')).toContain('animation: onboarding-guide-child-walk-in 1320ms cubic-bezier')
    expect(cssBlock('.onboarding-guide-child-walk-in .onboarding-guide-child-image')).toContain('animation: onboarding-guide-child-walk-step 330ms steps(1, end) infinite')
    expect(onboardingCss).toContain('@keyframes onboarding-guide-child-walk-in')
    expect(onboardingCss).toContain('translateX(30vw)')
    expect(onboardingCss).toContain('translateX(0)')
    expect(onboardingCss).toContain('@keyframes onboarding-guide-child-walk-step')
    expect(onboardingCss).toContain('translateY(-6px) rotate(2deg)')
    expect(onboardingCss).not.toContain('onboarding-guide-child-talk-frame')
    expect(cssBlock('.onboarding-bot-registration-guide')).toContain('left: 25%')
    expect(cssBlock('.onboarding-bot-registration-guide')).toContain('bottom: calc(var(--onboarding-dialogue-safe-bottom) - clamp(4px, 0.8vmin, 12px))')
    expect(cssBlock('.onboarding-bot-registration-guide')).toContain('width: clamp(116px, 9.6vw, 154px)')
    expect(cssBlock('.onboarding-bot-registration-guide')).toContain('z-index: 2')
    expect(cssBlock('.onboarding-bot-registration-guide')).not.toContain('animation:')
    expect(cssBlock('.onboarding-bot-registration-guide-enter')).toContain('animation: onboarding-registration-bot-pop-in 520ms')
    expect(cssBlock('.onboarding-bot-registration-guide-idle')).toContain('animation: onboarding-registration-bot-idle 1650ms ease-in-out infinite')
    expect(cssBlock('.onboarding-bot-registration-guide-idle img')).toContain('animation: onboarding-registration-bot-screen-breathe 1100ms ease-in-out infinite')
    expect(cssBlock('.onboarding-bot-registration-guide-failure')).toContain('animation: onboarding-registration-bot-failure-jitter 520ms steps(2, end) infinite')
    expect(cssBlock('.onboarding-bot-registration-guide-failure img')).toContain('animation: onboarding-registration-bot-failure-flicker 420ms steps(2, end) infinite')
    expect(cssBlock('.onboarding-player-portrait-mirror img')).toContain('transform: scaleX(-1)')
    expect(cssBlock('.onboarding-cappy.cappy-run')).toContain('left: 39%')
    expect(cssBlock('.onboarding-cappy.cappy-run')).toContain('width: clamp(150px, 14vw, 212px)')
    expect(cssBlock('.onboarding-cappy.cappy-run')).toContain('z-index: 2')
    expect(cssBlock('.onboarding-cappy.cappy-alert')).toContain('left: 40%')
    expect(cssBlock('.onboarding-cappy.cappy-alert')).toContain('bottom: calc(var(--onboarding-dialogue-safe-bottom) + clamp(8px, 1.6vmin, 18px))')
    expect(cssBlock('.onboarding-cappy.cappy-alert')).toContain('width: clamp(150px, 14vw, 212px)')
    expect(cssBlock('.onboarding-cappy.cappy-alert')).toContain('z-index: 2')
    expect(cssBlock('.onboarding-cappy.cappy-pickup')).toContain('animation: onboarding-cappy-pickup-motion 820ms ease-in-out infinite')
    expect(cssBlock('.onboarding-cappy.cappy-welcome')).toContain('left: 40%')
    expect(cssBlock('.onboarding-cappy.cappy-welcome')).toContain('width: clamp(150px, 14vw, 212px)')
    expect(cssBlock('.onboarding-cappy.cappy-welcome')).toContain('animation: onboarding-cappy-welcome-bob 1600ms ease-in-out infinite')
    expect(cssBlock('.onboarding-cappy.cappy-welcome img')).toContain('transform: scaleX(-1)')
    expect(cssBlock('.onboarding-cappy.cappy-run-looping')).toContain('animation: onboarding-cappy-run-hurry 680ms ease-in-out infinite')
    expect(cssBlock('.onboarding-cappy.cappy-delivery-hurry')).toContain('animation: onboarding-cappy-run-in-place-depth 620ms ease-in-out infinite')
    expect(cssBlock('.onboarding-cappy.cappy-delivery-exit')).toContain('animation: onboarding-cappy-exit-to-village 1250ms ease-in both')
    expect(cssBlock('.onboarding-cappy.cappy-delivery-exit .onboarding-cappy-exit-back')).toContain('animation: onboarding-cappy-back-run-step 360ms steps(1, end) infinite')
    expect(onboardingCss).toContain('translateY(-5px) scale(0.94)')
    expect(onboardingCss).toContain('transform: scaleX(-1) rotate(-2deg) translateX(-2px)')
    expect(onboardingCss).toContain('transform: scaleX(1) rotate(2deg) translateX(2px)')
    expect(onboardingCss).toContain('translateX(12vw) translateY(-15vw) scale(0.36)')
    expect(cssBlock('@keyframes onboarding-registration-bot-pop-in')).toContain('translateX(-36px)')
    expect(onboardingCss).toContain('@keyframes onboarding-registration-bot-idle')
    expect(onboardingCss).toContain('rotate(-1.2deg)')
    expect(onboardingCss).toContain('@keyframes onboarding-registration-bot-screen-breathe')
    expect(onboardingCss).toContain('brightness(1.08)')
    expect(onboardingCss).toContain('@keyframes onboarding-registration-bot-failure-jitter')
    expect(onboardingCss).toContain('rotate(-1.4deg)')
    expect(onboardingCss).toContain('@keyframes onboarding-registration-bot-failure-flicker')
    expect(onboardingCss).toContain('brightness(1.16) saturate(1.12)')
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

})
