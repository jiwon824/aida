import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

const storyCss = readFileSync('src/features/story/pages/story.css', 'utf8')

function cssBlock(selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = storyCss.match(new RegExp(`${escaped}\\s*\\{(?<body>[^}]*)\\}`))

  return match?.groups?.body ?? ''
}

describe('story visual contract', () => {
  it('keeps the story scene full bleed without a decorative frame border', () => {
    const frameBlock = cssBlock('.story-scene-frame')

    expect(frameBlock).not.toContain('border-image')
    expect(storyCss).not.toContain('pixel-frame.png')
  })

  it('lets onboarding story use the full app viewport like pet mode', () => {
    expect(cssBlock('#root:has(.story-page) .app-navbar')).toContain('display: none')
    expect(cssBlock('.app-main:has(.story-page)')).toContain('padding: 0')
  })
})
