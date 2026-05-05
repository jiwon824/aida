import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

const homeCss = readFileSync('src/features/home/pages/home.css', 'utf8')

function cssBlock(selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = homeCss.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{(?<body>[^}]*)\\}`))

  return match?.groups?.body ?? ''
}

describe('home visual contract', () => {
  it('keeps the mode cards balanced above the bottom edge', () => {
    const layoutBlock = cssBlock('.select-layout')

    expect(layoutBlock).toContain('justify-content: center')
    expect(layoutBlock).toContain('padding: 180px 52px 72px')
  })

  it('keeps soft brown borders around every mode card state', () => {
    const cardBlock = cssBlock('.module-card')
    const featuredCardBlock = cssBlock('.module-card.featured')
    const hoverCardBlock = cssBlock('.module-card:hover')

    expect(cardBlock).toContain('border: 4px solid rgba(139, 98, 49, 0.72)')
    expect(featuredCardBlock).toContain('border-color: rgba(139, 98, 49, 0.72)')
    expect(hoverCardBlock).toContain('border-color: rgba(139, 98, 49, 0.86)')
    expect(featuredCardBlock).not.toContain('rgba(69, 128, 76')
    expect(hoverCardBlock).not.toContain('#4d8f66')
  })
})
