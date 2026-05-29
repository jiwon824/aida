import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

const storyMnistCss = readFileSync('src/features/story/mnist/story-mnist.css', 'utf8').replace(/\r\n/g, '\n')
const mnistStoryExperienceCss = readFileSync(
  'src/features/mnist/components/MnistStoryExperience.css',
  'utf8',
).replace(/\r\n/g, '\n')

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

function cssBlocksFrom(css: string, selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const matches = css.matchAll(new RegExp(`(?:^|\\n)${escaped}\\s*\\{(?<body>[^}]*)\\}`, 'g'))

  return Array.from(matches, (match) => match.groups?.body ?? '').join('\n')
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
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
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

  it('keeps the correct choice feedback speech bubble slightly above the orbit stage', () => {
    const correctBubbleBlock = cssBlock('.story-mnist-correct-bubble')

    expect(correctBubbleBlock).toContain('bottom: calc(50% + clamp(150px, 19vh, 230px) + 24px)')
  })

  it('leaves more vertical room between wrong choice cards and the AI feedback', () => {
    const wrongFeedbackBlock = cssBlock('.story-mnist-wrong-feedback-scene')

    expect(wrongFeedbackBlock).toContain('gap: clamp(86px, 11vh, 124px)')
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

  it('uses the shared block style for the MNIST collection workspace', () => {
    const experienceBlock = cssBlockFrom(mnistStoryExperienceCss, '.mnist-story-experience')
    const targetBlock = cssBlockFrom(mnistStoryExperienceCss, '.mnist-story-target')
    const padBlock = cssBlocksFrom(mnistStoryExperienceCss, '.mnist-story-pad')
    const progressBlock = cssBlockFrom(mnistStoryExperienceCss, '.mnist-story-total-progress')
    const progressFillBlock = cssBlockFrom(mnistStoryExperienceCss, '.mnist-story-total-progress-fill')
    const slotBlock = cssBlockFrom(mnistStoryExperienceCss, '.mnist-story-card-slot')
    const filledSlotBlock = cssBlockFrom(mnistStoryExperienceCss, '.mnist-story-card-slot.filled')

    expect(experienceBlock).toContain('grid-template-columns: minmax(300px, 0.95fr) minmax(240px, 0.62fr)')
    expect(experienceBlock).toContain('width: min(900px, calc(100vw - 32px))')
    expect(targetBlock).toContain('border: 3px solid #5b3b1e')
    expect(targetBlock).toContain('background: #ffcf6f')
    expect(targetBlock).toContain('box-shadow: 0 6px 0 #8b5a24')
    expect(padBlock).toContain('width: min(300px, 100%, 36dvh)')
    expect(padBlock).toContain('background:')
    expect(padBlock).toContain('#fff8e8')
    expect(progressBlock).toContain('border: 3px solid #5b3b1e')
    expect(progressBlock).toContain('box-shadow: 0 6px 0 #8b5a24')
    expect(progressFillBlock).toContain('background: #ffd36a')
    expect(slotBlock).toContain('background: #fff8e8')
    expect(slotBlock).toContain('box-shadow: inset 0 0 0 2px rgb(255 255 255 / 46%)')
    expect(filledSlotBlock).toContain('background: #ffcf6f')
    expect(filledSlotBlock).toContain('box-shadow: inset 0 0 0 2px rgb(255 248 232 / 48%)')
    expect(padBlock).not.toContain('0 8px 0 #8b5a24')
    expect(slotBlock).not.toContain('0 4px 0')
    expect(filledSlotBlock).not.toContain('0 5px 0 #8b5a24')
  })

  it('keeps collection character guidance in a reserved grid column instead of an overlay', () => {
    const collectionExperienceBlock = cssBlock(
      '.story-mnist-interaction-layer .mnist-story-experience.with-collection-reaction',
    )
    const collectionSlotBlock = cssBlock(
      '.story-mnist-interaction-layer .mnist-story-experience.with-collection-reaction .mnist-story-collection-reaction',
    )
    const collectionReactionBlock = cssBlock('.story-mnist-collection-reaction')
    const collectionCharacterBlock = cssBlock('.story-mnist-collection-reaction-character')
    const collectionCharacterImageBlock = cssBlock('.story-mnist-collection-reaction-character img')
    const legacyReactionBlock = cssBlock('.story-mnist-character-reaction')

    expect(collectionExperienceBlock).toContain(
      'grid-template-columns: minmax(160px, 220px) minmax(320px, 380px) minmax(260px, 360px)',
    )
    expect(collectionSlotBlock).toContain('grid-column: 1')
    expect(collectionSlotBlock).toContain('align-self: center')
    expect(collectionSlotBlock).toContain('justify-self: stretch')
    expect(collectionSlotBlock).toContain('width: 100%')
    expect(collectionReactionBlock).toContain('position: relative')
    expect(collectionCharacterBlock).toContain('position: relative')
    expect(collectionCharacterBlock).toContain('display: inline-grid')
    expect(collectionCharacterImageBlock).toContain('width: clamp(72px, 12vmin, 112px)')
    expect(legacyReactionBlock).toContain('position: absolute')
  })

  it('anchors collection reaction bubbles above the actual character box', () => {
    const collectionBubbleBlock = cssBlock(
      '.story-mnist-collection-reaction-character .story-mnist-collection-reaction-bubble',
    )

    expect(collectionBubbleBlock).toContain('bottom: calc(100% + clamp(8px, 1.4vmin, 16px))')
    expect(collectionBubbleBlock).toContain('left: 50%')
    expect(collectionBubbleBlock).toContain('transform: translateX(-50%)')
    expect(collectionBubbleBlock).toContain('width: min(190px, 36vw)')
    expect(collectionBubbleBlock).toContain('overflow-wrap: keep-all')
  })

  it('uses the existing left collection character for reward motion', () => {
    const rewardCharacterBlock = cssBlock(
      '.story-mnist-interaction-layer .mnist-story-experience.is-collection-reward .story-mnist-collection-reaction-character',
    )
    const rewardBubbleBlock = cssBlock(
      '.story-mnist-interaction-layer .mnist-story-experience.is-collection-reward .story-mnist-collection-reaction-bubble',
    )

    expect(rewardCharacterBlock).toContain('animation: story-mnist-collection-reward-hop')
    expect(rewardBubbleBlock).toContain('animation: story-mnist-collection-reward-bubble')
    expect(storyMnistCss).toContain('@keyframes story-mnist-collection-reward-hop')
    expect(storyMnistCss).toContain('@keyframes story-mnist-collection-reward-bubble')
  })

  it('centers the collection reaction bubble tail toward the centered character', () => {
    const collectionBubbleTailBlock = cssBlock('.story-mnist-collection-reaction-bubble::after')

    expect(collectionBubbleTailBlock).toContain('left: 50%')
    expect(collectionBubbleTailBlock).toContain('transform: translateX(-50%) rotate(45deg)')
  })

  it('inherits the late test action button styling for the discovery handwriting actions', () => {
    const baseActionBlock = cssBlockFrom(mnistStoryExperienceCss, '.mnist-story-action')
    const baseActiveBlock = cssBlockFrom(mnistStoryExperienceCss, '.mnist-story-action:active')
    const baseClearBlock = cssBlockFrom(mnistStoryExperienceCss, '.mnist-story-clear')
    const discoveryActionBlock = cssBlocks('.story-mnist-discovery-story-ui .mnist-story-action')
    const discoveryClearBlock = cssBlocks('.story-mnist-discovery-story-ui .mnist-story-clear')

    expect(baseActionBlock).toContain('background: #ffb84d')
    expect(baseActionBlock).toContain('box-shadow: 0 5px 0 #8b5a24')
    expect(baseActiveBlock).toContain('transform: translateY(2px)')
    expect(baseActiveBlock).toContain('box-shadow: 0 3px 0 #8b5a24')
    expect(baseClearBlock).toContain('background: #fff8e8')
    expect(baseClearBlock).toContain('box-shadow: 0 5px 0 #8b5a24')
    expect(discoveryActionBlock).toContain('width: min(360px, 100%)')
    expect(discoveryClearBlock).toContain('width: min(360px, 100%)')
    expect(storyMnistCss).not.toContain('mnist-story-next-corner')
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
    expect(reactionBubbleBlock).toContain('bottom: calc(100% + clamp(8px, 1.4vmin, 16px))')
    expect(reactionBubbleBlock).toContain('overflow-wrap: keep-all')
  })

  it('aligns the final focused test layout with the discovery handwriting test', () => {
    const focusedExperienceBlock = cssBlock(
      '.story-mnist-interaction-layer .mnist-story-experience.focused-test',
    )
    const focusedTargetBlock = cssBlock(
      '.story-mnist-interaction-layer .mnist-story-experience.focused-test .mnist-story-target',
    )
    const focusedPadBlock = cssBlock(
      '.story-mnist-interaction-layer .mnist-story-experience.focused-test .mnist-story-pad',
    )
    const focusedPadBeforeBlock = cssBlock(
      '.story-mnist-interaction-layer .mnist-story-experience.focused-test .mnist-story-pad::before',
    )
    const guideReactionBlock = cssBlock(
      '.story-mnist-interaction-layer .mnist-story-experience.focused-test .mnist-story-guide-reaction',
    )
    const guideReactionImageBlock = cssBlock(
      '.story-mnist-interaction-layer .mnist-story-experience.focused-test .mnist-story-guide-reaction img',
    )
    const guideReactionBubbleBlock = cssBlock(
      '.story-mnist-interaction-layer .mnist-story-experience.focused-test .mnist-story-guide-reaction-bubble',
    )
    expect(focusedExperienceBlock).toContain(
      'grid-template-columns: minmax(300px, max-content) minmax(190px, 250px)',
    )
    expect(focusedExperienceBlock).toContain('width: min(900px, 100%)')
    expect(focusedExperienceBlock).toContain('height: min(620px, 100%)')
    expect(focusedTargetBlock).toContain('display: none')
    expect(focusedPadBlock).toContain('width: min(330px, 100%, 42dvh)')
    expect(focusedPadBlock).toContain('aspect-ratio: 0.82 / 1')
    expect(focusedPadBlock).toContain('overflow: hidden')
    expect(focusedPadBeforeBlock).toContain('#ffd36a')
    expect(guideReactionBlock).toContain('width: min(270px, 100%)')
    expect(guideReactionBlock).toContain('min-height: 190px')
    expect(guideReactionImageBlock).toContain('width: 124px')
    expect(guideReactionBubbleBlock).toContain('bottom: 136px')
    expect(guideReactionBubbleBlock).toContain('left: clamp(20px, 3vw, 40px)')
  })

  it('uses one speech bubble text weight across MNIST story bubbles', () => {
    const speechBubbleBlock = cssBlock('.mnist-speech-bubble')

    expect(speechBubbleBlock).toContain('font-weight: 900')
  })

  it('places the ready completion cheer in the former card area without static confetti nodes', () => {
    const cheerBlock = cssBlock('.story-mnist-ready-cheer')
    const cheerBubbleBlock = cssBlock('.story-mnist-ready-cheer .story-mnist-ready-cheer-bubble')

    expect(cheerBlock).toContain('top: 53%')
    expect(cheerBlock).toContain('left: 31%')
    expect(cheerBlock).toContain('z-index: 3')
    expect(cheerBlock).toContain('gap: clamp(54px, 6.2vw, 104px)')
    expect(cheerBlock).toContain('width: min(760px, 54vw)')
    expect(cheerBubbleBlock).toContain('width: min(176px, 14vw)')
    expect(cheerBubbleBlock).toContain('bottom: calc(100% + clamp(8px, 1.4vmin, 16px))')
    expect(cheerBubbleBlock).toContain('text-align: center')
    expect(cheerBubbleBlock).toContain('white-space: normal')
    expect(cssBlock('.story-mnist-ready-cheer-character.child .story-mnist-ready-cheer-bubble')).toContain('translateX(-58%)')
    expect(cssBlock('.story-mnist-ready-cheer-character.player .story-mnist-ready-cheer-bubble')).toContain('translateX(-42%)')
    expect(cssBlock('.story-mnist-ready-cheer-character')).toContain('story-mnist-ready-cheer-jump 840ms 420ms')
    expect(cssBlock('.story-mnist-ready-cheer-character')).toContain('3 both')
    expect(cssBlock('.story-mnist-ready-cheer-character.player img')).toContain('transform: scaleX(-1)')
    expect(storyMnistCss).toContain('@keyframes story-mnist-ready-cheer-jump')
    expect(storyMnistCss).not.toContain('.story-mnist-ready-confetti')
    expect(storyMnistCss).not.toContain('.story-mnist-confetti-piece')
  })

  it('flips the ambient MNIST player sprite without flipping dialogue text', () => {
    expect(cssBlock('.mnist-character-player .mnist-character-image')).toContain('transform: scaleX(-1)')
  })
})
