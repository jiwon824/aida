import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

const storyCss = readFileSync('src/features/story/shared/story.css', 'utf8')

function cssBlock(selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = storyCss.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{(?<body>[^}]*)\\}`))

  return match?.groups?.body ?? ''
}

describe('story visual contract', () => {
  it('keeps the story scene full bleed while drawing the frame as an overlay', () => {
    const frameBlock = cssBlock('.story-scene-frame')
    const frameOverlayBlock = cssBlock('.story-scene-frame::after')

    expect(frameBlock).not.toContain('border-image')
    expect(frameBlock).toContain('padding: 0')
    expect(frameBlock).toContain('--story-frame-border-width: clamp(30px, 4.2vmin, 46px)')
    expect(frameOverlayBlock).toContain(
      "border-image: url('@/assets/images/common/story-scene-frame-overlay.webp') 90 round",
    )
    expect(frameOverlayBlock).toContain('position: absolute')
    expect(frameOverlayBlock).toContain('inset: -8px')
    expect(frameOverlayBlock).toContain('border: var(--story-frame-border-width) solid transparent')
  })

  it('lets onboarding story use the full app viewport like pet mode', () => {
    expect(cssBlock('#root:has(.story-page) .app-navbar')).toContain('display: none')
    expect(cssBlock('.app-main:has(.story-page)')).toContain('padding: 0')
  })

  it('lets character portraits rise above the dialogue panel without clipping', () => {
    const dialoguePanelBlock = cssBlock('.story-scene-dialogue-panel')
    const characterDialogueBlock = cssBlock('.story-character-dialogue')
    const portraitBlock = cssBlock('.story-character-portrait')
    const dialogueBodyBlock = cssBlock('.story-character-dialogue-body')

    expect(dialoguePanelBlock).toContain('overflow: visible')
    expect(characterDialogueBlock).toContain('height: 100%')
    expect(characterDialogueBlock).toContain('display: grid')
    expect(characterDialogueBlock).toContain('align-items: center')
    expect(characterDialogueBlock).toContain('position: relative')
    expect(characterDialogueBlock).not.toContain('grid-template-columns')
    expect(characterDialogueBlock).not.toContain('min-height')
    expect(portraitBlock).toContain('position: absolute')
    expect(portraitBlock).toContain('top: auto')
    expect(portraitBlock).toContain('--story-character-portrait-bottom: calc(var(--story-frame-border-width) + clamp(34px, 4dvh, 52px))')
    expect(portraitBlock).toContain('bottom: var(--story-character-portrait-bottom)')
    expect(portraitBlock).toContain('width: auto')
    expect(portraitBlock).toContain('height: clamp(180px, 30dvh, 292px)')
    expect(portraitBlock).toContain('display: block')
    expect(portraitBlock).toContain('max-width: clamp(132px, 18vw, 230px)')
    expect(portraitBlock).toContain('object-position: center bottom')
    expect(dialogueBodyBlock).toContain('gap: 12px')
    expect(dialogueBodyBlock).not.toContain('padding-top')
    expect(dialogueBodyBlock).not.toContain('max-height')
    expect(dialogueBodyBlock).not.toContain('overflow')
  })

  it('keeps the next action anchored in the dialogue panel', () => {
    const actionsBlock = cssBlock('.story-actions')
    const rightDialogueActionsBlock = cssBlock('.story-scene-dialogue-panel.story-character-dialogue-panel-right .story-actions')
    const textActionBlock = cssBlock('.story-text-action')
    const anchoredTextActionBlock = cssBlock('.story-actions .story-text-action')

    expect(actionsBlock).toContain('position: absolute')
    expect(actionsBlock).toContain('right: clamp(20px, 4vw, 52px)')
    expect(actionsBlock).toContain('bottom: clamp(12px, 1.5vw, 18px)')
    expect(actionsBlock).toContain('width: clamp(92px, 11vw, 148px)')
    expect(rightDialogueActionsBlock).toContain('right: calc(clamp(20px, 4vw, 52px) + 200px)')
    expect(textActionBlock).toContain('white-space: nowrap')
    expect(textActionBlock).not.toContain('width: 100%')
    expect(textActionBlock).not.toContain('text-align: right')
    expect(anchoredTextActionBlock).toContain('width: 100%')
    expect(anchoredTextActionBlock).toContain('text-align: right')
  })

  it('keeps dialogue panel height stable with the larger shared dialogue size', () => {
    const dialoguePanelBlock = cssBlock('.story-scene-dialogue-panel')
    const characterDialogueBlock = cssBlock('.story-character-dialogue')
    const speakerBlock = cssBlock('.story-dialogue-speaker')
    const characterSpeakerBlock = cssBlock('.story-character-dialogue .story-dialogue-speaker')
    const dialogueBodyBlock = cssBlock('.story-character-dialogue-body')
    const textBlock = cssBlock('.story-dialogue-text')

    expect(dialoguePanelBlock).toContain('height: clamp(176px, 24dvh, 198px)')
    expect(dialoguePanelBlock).not.toContain('min-height: clamp(96px, 15dvh, 132px)')
    expect(speakerBlock).toContain('width: fit-content')
    expect(speakerBlock).toContain('min-width: 112px')
    expect(speakerBlock).toContain('padding: 8px 24px')
    expect(speakerBlock).toContain('white-space: nowrap')
    expect(speakerBlock).toContain('font-size: 32px')
    expect(speakerBlock).toContain('line-height: 0.92')
    expect(speakerBlock).toContain('transform: translateY(-2px)')
    expect(speakerBlock).toContain('border: 3px solid #B89A6B')
    expect(speakerBlock).toContain('border-radius: 18px')
    expect(speakerBlock).toContain('background: #F1E3C7')
    expect(speakerBlock).toContain('color: #5A3418')
    expect(speakerBlock).not.toContain('box-shadow')
    expect(characterDialogueBlock).toContain('--story-character-dialogue-content-start: clamp(132px, 18vw, 224px)')
    expect(dialogueBodyBlock).toContain('position: relative')
    expect(dialogueBodyBlock).toContain('align-self: stretch')
    expect(dialogueBodyBlock).toContain('align-content: center')
    expect(dialogueBodyBlock).toContain('justify-items: start')
    expect(characterSpeakerBlock).toContain('position: absolute')
    expect(characterSpeakerBlock).toContain('top: clamp(-39px, calc(-3.2dvh - 17px), -42px)')
    expect(characterSpeakerBlock).toContain('left: 0')
    expect(characterSpeakerBlock).not.toContain('left: var(--story-character-dialogue-content-start)')
    expect(characterSpeakerBlock).toContain('min-width: clamp(86px, 8vw, 122px)')
    expect(textBlock).toContain('font-size: clamp(20px, 1.9vw, 26px)')
    expect(textBlock).toContain('width: fit-content')
    expect(textBlock).toContain('max-width: 100%')
    expect(textBlock).toContain('justify-self: start')
    expect(textBlock).not.toMatch(/(?:^|\n)\s*height:/)
  })

  it('gives registration forms enough panel space to keep actions visible', () => {
    const registrationPanelBlock = cssBlock('.story-scene-dialogue-panel.registration')
    const registrationFormBlock = cssBlock('.story-registration-form')
    const registrationActionsBlock = cssBlock('.story-registration-actions')
    const registrationCharacterGridBlock = cssBlock('.story-scene-dialogue-panel.registration .story-character-grid')

    expect(registrationPanelBlock).toContain('height: clamp(228px, 32dvh, 300px)')
    expect(registrationFormBlock).toContain('height: 100%')
    expect(registrationFormBlock).toContain('min-height: 0')
    expect(registrationActionsBlock).toContain('flex-shrink: 0')
    expect(registrationCharacterGridBlock).toContain('max-height: min(16dvh, 128px)')
  })

  it('keeps the speaker label aligned consistently for left and right characters', () => {
    const rightSpeakerBlock = cssBlock('.story-character-dialogue.right .story-dialogue-speaker')

    expect(rightSpeakerBlock).toContain('left: 0')
    expect(rightSpeakerBlock).toContain('right: auto')
    expect(rightSpeakerBlock).not.toContain('right: var(--story-character-dialogue-content-start)')
    expect(rightSpeakerBlock).not.toContain('justify-self: end')
  })

  it('does not mirror right-side character portraits', () => {
    const rightPortraitImageBlock = cssBlock('.story-character-dialogue.right .story-character-portrait')

    expect(rightPortraitImageBlock).not.toContain('scaleX(-1)')
  })

  it('offsets the right-side portrait slightly outward', () => {
    const rightPortraitBlock = cssBlock('.story-character-dialogue.right .story-character-portrait')

    expect(rightPortraitBlock).toContain('right: calc(var(--story-character-dialogue-content-start) / 2)')
    expect(rightPortraitBlock).toContain('transform: translateX(50%)')
  })
})
