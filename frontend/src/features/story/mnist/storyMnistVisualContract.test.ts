import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

const storyMnistCss = readFileSync('src/features/story/mnist/story-mnist.css', 'utf8')
const mnistStoryExperienceCss = readFileSync(
  'src/features/mnist/components/MnistStoryExperience.css',
  'utf8',
)

function cssBlock(selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = storyMnistCss.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{(?<body>[^}]*)\\}`))

  return match?.groups?.body ?? ''
}

function cssBlocks(selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const matches = storyMnistCss.matchAll(new RegExp(`(?:^|\\n)${escaped}\\s*\\{(?<body>[^}]*)\\}`, 'g'))

  return Array.from(matches, (match) => match.groups?.body ?? '').join('\n')
}

function cssBlockFrom(css: string, selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = css.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{(?<body>[^}]*)\\}`))

  return match?.groups?.body ?? ''
}

describe('story MNIST visual contract', () => {
  it('keeps the interaction layer above the reserved dialogue area', () => {
    const interactionLayerBlock = cssBlock('.story-mnist-interaction-layer')

    expect(interactionLayerBlock).toContain('top: clamp(40px, 6vmin, 72px)')
    expect(interactionLayerBlock).toContain('left: clamp(28px, 5vw, 72px)')
    expect(interactionLayerBlock).toContain('right: clamp(28px, 5vw, 72px)')
    expect(interactionLayerBlock).toContain('bottom: calc(clamp(144px, 20dvh, 176px) + clamp(16px, 3vmin, 28px))')
  })

  it('lets the mini choice title grow from its text plus side padding', () => {
    const titleBlock = cssBlock('.story-mnist-mini-choice-question')
    const titleBackgroundBlock = cssBlock('.story-mnist-mini-choice-title-bg')

    expect(titleBlock).toContain('width: min(560px, calc(100% - 48px))')
    expect(titleBlock).toContain('padding: clamp(14px, 1.8vmin, 18px) clamp(34px, 5vw, 58px)')
    expect(titleBlock).toContain('border: 3px solid #5b3b1e')
    expect(titleBlock).toContain('border-radius: 8px')
    expect(titleBlock).toContain('background: #ffcf6f')
    expect(titleBlock).toContain('box-shadow: 0 6px 0 #8b5a24')
    expect(titleBlock).toContain('isolation: isolate')
    expect(titleBackgroundBlock).toContain('display: none')
  })

  it('sizes mini choice sample cards from their card container instead of the viewport', () => {
    const cardFrontBlock = cssBlock('.story-mnist-choice-card-front')
    const sampleRowBlock = cssBlock('.story-mnist-choice-card-samples')
    const sampleCardBlock = cssBlock('.story-mnist-choice-card-samples span')

    expect(cardFrontBlock).toContain('overflow: hidden')
    expect(sampleRowBlock).toContain('--mnist-choice-sample-width: clamp(30px, 21%, 54px)')
    expect(sampleCardBlock).toContain('width: var(--mnist-choice-sample-width)')
    expect(sampleCardBlock).not.toContain('width: clamp(52px, 7vw, 68px)')
  })

  it('keeps mini choice cards compact above the dialogue-safe area', () => {
    const rowBlock = cssBlock('.story-mnist-choice-card-row')
    const cardBlock = cssBlock('.story-mnist-choice-card')
    const cardFrameBlock = cssBlock('.story-mnist-choice-card-front,\n.story-mnist-choice-card-back')
    const cardFrontBlock = cssBlock('.story-mnist-choice-card-front')
    const sampleRowBlock = cssBlock('.story-mnist-choice-card-samples')
    const titleBlock = cssBlock('.story-mnist-choice-card-title')

    expect(rowBlock).toContain('top: clamp(170px, 22dvh, 210px)')
    expect(rowBlock).toContain('width: min(980px, calc(100% - 96px))')
    expect(cardBlock).toContain('max-height: min(390px, calc(100dvh - 330px))')
    expect(cardFrameBlock).toContain('border: 3px solid #5b3b1e')
    expect(cardFrameBlock).toContain('border-radius: 8px')
    expect(cardFrameBlock).not.toContain('box-shadow: 0 8px 0 #8b5a24')
    expect(cardFrameBlock).toContain('box-shadow: 0 8px 18px rgb(35 20 10 / 22%)')
    expect(sampleRowBlock).toContain('height: clamp(78px, 11dvh, 108px)')
    expect(titleBlock).toContain('font-size: clamp(0.9rem, 1.35vw, 1.08rem)')
  })

  it('gives unselected mini choice cards an onboarding-style hover and focus lift', () => {
    const hoverBlock = cssBlock('.story-mnist-choice-card:not(.is-selected):not(.is-dimmed):hover')
    const hoverFrontBlock = cssBlock('.story-mnist-choice-card:not(.is-selected):not(.is-dimmed):hover .story-mnist-choice-card-front')
    const focusFrontBlock = cssBlock('.story-mnist-choice-card:not(.is-selected):not(.is-dimmed):focus-visible .story-mnist-choice-card-front')

    expect(hoverBlock).toContain('filter: brightness(1.05)')
    expect(hoverBlock).toContain('transform: translateY(-12px) scale(1.08)')
    expect(hoverFrontBlock).toContain('border-color: #ffd36a')
    expect(hoverFrontBlock).toContain('outline: 4px solid rgb(255 211 106 / 78%)')
    expect(hoverFrontBlock).toContain('0 0 0 4px rgb(255 248 226 / 70%)')
    expect(hoverFrontBlock).toContain('0 16px 28px rgb(35 20 10 / 32%)')
    expect(focusFrontBlock).toContain('border-color: #ffd36a')
    expect(focusFrontBlock).toContain('outline: 4px solid rgb(255 211 106 / 78%)')
  })

  it('matches the focused MNIST test overlay darkness to the existing story overlays', () => {
    const miniChoiceOverlayBlock = cssBlock('.story-mnist-mini-choice-scene::before')
    const interactionOverlayBlock = cssBlock('.story-mnist-interaction-layer::before')
    const interactionExperienceBlock = cssBlock('.story-mnist-interaction-layer .mnist-story-experience')
    const focusedTestOverlayBlock = cssBlockFrom(mnistStoryExperienceCss, '.mnist-story-focus-backdrop')

    expect(miniChoiceOverlayBlock).toContain('background: rgb(0 0 0 / 72%)')
    expect(interactionOverlayBlock).toContain('background: rgb(0 0 0 / 72%)')
    expect(interactionOverlayBlock).toContain('z-index: 0')
    expect(interactionExperienceBlock).toContain('z-index: 1')
    expect(focusedTestOverlayBlock).toBe('')
  })

  it('uses the onboarding-style 3D block treatment for the discovery handwriting actions', () => {
    const primaryActionBlock = cssBlocks('.story-mnist-discovery-story-ui .mnist-story-action')
    const secondaryActionBlock = cssBlock('.story-mnist-discovery-story-ui .mnist-story-clear')
    const activeActionBlock = cssBlock('.story-mnist-discovery-story-ui .mnist-story-action:not(:disabled):active')
    const nextCornerActionBlock = cssBlock('.story-mnist-discovery-story-ui .mnist-story-actions.mnist-story-next-corner .mnist-story-action')

    expect(primaryActionBlock).toContain('border: 3px solid #5b3b1e')
    expect(primaryActionBlock).toContain('border-radius: 8px')
    expect(primaryActionBlock).toContain('background: #ffb84d')
    expect(primaryActionBlock).toContain('box-shadow: 0 6px 0 #8b5a24')
    expect(activeActionBlock).toContain('transform: translateY(3px)')
    expect(activeActionBlock).toContain('box-shadow: 0 3px 0 #8b5a24')
    expect(secondaryActionBlock).toContain('background: #fff8e8')
    expect(secondaryActionBlock).toContain('box-shadow: 0 5px 0 #8b5a24')
    expect(nextCornerActionBlock).toContain('box-shadow: 0 6px 0 #8b5a24')
    expect(nextCornerActionBlock).not.toContain('story-mnist-next-sparkle')
  })

  it('keeps the S160 interaction card completion animation scoped to filled slots', () => {
    const filledSlotBlock = cssBlockFrom(mnistStoryExperienceCss, '.mnist-story-card-slot.filled')

    expect(filledSlotBlock).toContain('animation: card-slot-collected 720ms linear')
    expect(mnistStoryExperienceCss).toContain('@keyframes card-slot-collected')
    expect(mnistStoryExperienceCss).not.toContain('@keyframes mnist-story-slot-pop')
  })

  it('keeps MNIST character reaction bubbles compact near the character', () => {
    const reactionBubbleBlock = cssBlock(
      '.story-mnist-character-reaction .story-mnist-character-reaction-bubble',
    )

    expect(reactionBubbleBlock).toContain('width: min(210px, 26vw)')
    expect(reactionBubbleBlock).toContain('max-width: min(210px, 26vw)')
    expect(reactionBubbleBlock).toContain('overflow-wrap: keep-all')
  })

  it('places the ready completion cheer in the former card area without static confetti nodes', () => {
    const cheerBlock = cssBlock('.story-mnist-ready-cheer')
    const cheerBubbleBlock = cssBlock('.story-mnist-ready-cheer-bubble')

    expect(cheerBlock).toContain('top: 54%')
    expect(cheerBlock).toContain('left: 32%')
    expect(cheerBlock).toContain('z-index: 3')
    expect(cheerBlock).toContain('gap: clamp(42px, 6vw, 92px)')
    expect(cheerBlock).toContain('width: min(720px, 58vw)')
    expect(cheerBubbleBlock).toContain('width: min(190px, 18vw)')
    expect(cheerBubbleBlock).toContain('text-align: center')
    expect(cssBlock('.story-mnist-ready-cheer-character.player img')).toContain('transform: scaleX(-1)')
    expect(storyMnistCss).not.toContain('.story-mnist-ready-confetti')
    expect(storyMnistCss).not.toContain('.story-mnist-confetti-piece')
  })

  it('flips the ambient MNIST player sprite without flipping dialogue text', () => {
    expect(cssBlock('.mnist-character-player .mnist-character-image')).toContain('transform: scaleX(-1)')
  })
})
