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
})
