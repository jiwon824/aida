import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

const homeCss = readFileSync('src/features/home/pages/home.css', 'utf8')

function cssBlock(selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = homeCss.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{(?<body>[^}]*)\\}`))

  return match?.groups?.body ?? ''
}

describe('home visual contract', () => {
  it('uses compact mission cards with room for descriptions', () => {
    const layoutBlock = cssBlock('.select-layout')
    const cardBlock = cssBlock('.module-card')
    const descriptionBlock = cssBlock('.module-card-description')

    expect(layoutBlock).toContain('justify-content: center')
    expect(layoutBlock).toContain('padding: 156px 52px 72px')
    expect(homeCss).not.toContain('.home-heading p')
    expect(cardBlock).toContain('border-radius: 8px')
    expect(cardBlock).toContain('min-height: 300px')
    expect(descriptionBlock).toContain('font-size: 16px')
    expect(descriptionBlock).toContain('word-break: keep-all')
  })

  it('keeps wood-framed borders around every mode card state', () => {
    const cardBlock = cssBlock('.module-card')
    const featuredCardBlock = cssBlock('.module-card.featured')
    const hoverCardBlock = cssBlock('.module-card:hover')

    expect(cardBlock).toContain('border: 4px solid #5b3b1e')
    expect(cardBlock).toContain('background: rgb(255 248 232 / 94%)')
    expect(featuredCardBlock).toContain('border-color: #5b3b1e')
    expect(featuredCardBlock).toContain('background: rgb(255 248 232 / 94%)')
    expect(hoverCardBlock).toContain('border-color: #2f2924')
    expect(featuredCardBlock).not.toContain('rgba(69, 128, 76')
    expect(hoverCardBlock).not.toContain('#4d8f66')
  })
})
