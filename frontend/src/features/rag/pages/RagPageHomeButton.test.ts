import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

describe('RagPage home button', () => {
  it('always shows the shared HOME navigation button on RAG surfaces', () => {
    const source = readFileSync(resolve(__dirname, './RagPage.tsx'), 'utf8')

    expect(source).toContain('const homeButton = (')
    expect(source).toContain('className="experience-home-button"')
    expect(source).toContain("onClick={() => navigate('/home')}")
    expect(source).toContain('홈으로')
    expect(source).not.toContain("searchParams.get('returnTo') === 'home'")
  })
})
