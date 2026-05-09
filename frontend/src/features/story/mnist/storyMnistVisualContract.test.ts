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

    expect(titleBlock).toContain('box-sizing: content-box')
    expect(titleBlock).toContain('width: max-content')
    expect(titleBlock).toContain('padding: clamp(12px, 1.8vmin, 18px) clamp(132px, 14vw, 220px)')
    expect(titleBlock).toContain('isolation: isolate')
    expect(titleBackgroundBlock).toContain('width: 100%')
    expect(titleBackgroundBlock).toContain('height: 100%')
    expect(titleBackgroundBlock).toContain('filter: drop-shadow')
  })

  it('sizes mini choice sample cards from their card container instead of the viewport', () => {
    const cardFrontBlock = cssBlock('.story-mnist-choice-card-front')
    const sampleRowBlock = cssBlock('.story-mnist-choice-card-samples')
    const sampleCardBlock = cssBlock('.story-mnist-choice-card-samples span')

    expect(cardFrontBlock).toContain('overflow: hidden')
    expect(sampleRowBlock).toContain('--mnist-choice-sample-width: clamp(38px, 24%, 68px)')
    expect(sampleCardBlock).toContain('width: var(--mnist-choice-sample-width)')
    expect(sampleCardBlock).not.toContain('width: clamp(52px, 7vw, 68px)')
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
})
