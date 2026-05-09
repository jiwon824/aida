import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

describe('pet discovery quiz typography', () => {
  it('applies DungGeunMo only to the quiz question and answer controls', () => {
    const cssPath = resolve(__dirname, 'story-pet.discovery.css')
    const css = readFileSync(cssPath, 'utf8')

    expect(css).toMatch(/\.pet-discovery-choice-title\s*\{[^}]*font-family:\s*'DungGeunMo'/s)
    expect(css).toMatch(/\.pet-discovery-choice-button\s*\{[^}]*font-family:\s*'DungGeunMo'/s)
  })

  it('swaps the quiz card and answer button background colors', () => {
    const cssPath = resolve(__dirname, 'story-pet.discovery.css')
    const css = readFileSync(cssPath, 'utf8')

    expect(css).toMatch(/\.pet-discovery-choice-panel\s*\{[^}]*background:\s*linear-gradient\(180deg,\s*#fff4d8 0%,\s*#f2dfbf 100%\);/s)
    expect(css).toMatch(/\.pet-discovery-choice-button\s*\{[^}]*background:\s*rgba\(255,\s*250,\s*239,\s*0\.98\);/s)
    expect(css).toMatch(/\.pet-discovery-choice-button\s*\{[^}]*color:\s*#4a4036;/s)
    expect(css).toMatch(/\.pet-discovery-choice-button\s*\{[^}]*font-size:\s*clamp\(17px,\s*1\.7vw,\s*24px\);/s)
    expect(css).toMatch(/\.pet-discovery-choice-button:hover\s*\{[^}]*background:\s*rgba\(255,\s*244,\s*220,\s*0\.98\);/s)
  })
})
