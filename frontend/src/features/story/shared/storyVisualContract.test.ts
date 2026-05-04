import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

const storyCss = readFileSync('src/features/story/shared/story.css', 'utf8')

function cssBlock(selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = storyCss.match(new RegExp(`${escaped}\\s*\\{(?<body>[^}]*)\\}`))

  return match?.groups?.body ?? ''
}

describe('story visual contract', () => {
  it('keeps the story scene full bleed while drawing the frame as an overlay', () => {
    const frameBlock = cssBlock('.story-scene-frame')
    const frameOverlayBlock = cssBlock('.story-scene-frame::after')

    expect(frameBlock).not.toContain('border-image')
    expect(frameBlock).toContain('padding: 0')
    expect(frameOverlayBlock).toContain(
      "border-image: url('@/assets/images/common/story-scene-frame-overlay.png') 90 round",
    )
    expect(frameOverlayBlock).toContain('position: absolute')
    expect(frameOverlayBlock).toContain('inset: -8px')
  })

  it('lets onboarding story use the full app viewport like pet mode', () => {
    expect(cssBlock('#root:has(.story-page) .app-navbar')).toContain('display: none')
    expect(cssBlock('.app-main:has(.story-page)')).toContain('padding: 0')
  })

  it('keeps the back action as a quiet scene overlay', () => {
    const backActionBlock = cssBlock('.story-back-action')

    expect(backActionBlock).toContain('position: absolute')
    expect(backActionBlock).toContain('z-index: 3')
    expect(backActionBlock).toContain('border: 0')
  })
})
