import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

describe('pet discovery quiz typography', () => {
  it('applies PretendardBold only to the quiz question and answer controls', () => {
    const cssPath = resolve(__dirname, 'story-pet.discovery.css')
    const css = readFileSync(cssPath, 'utf8')

    expect(css).toMatch(/\.pet-discovery-choice-title\s*\{[^}]*font-family:\s*'PretendardBold'/s)
    expect(css).toMatch(/\.pet-discovery-choice-title\s*\{[^}]*font-weight:\s*700;/s)
    expect(css).toMatch(/\.pet-discovery-choice-button\s*\{[^}]*font-family:\s*'PretendardBold'/s)
    expect(css).toMatch(/\.pet-discovery-choice-button\s*\{[^}]*font-weight:\s*600;/s)
  })

  it('uses the softer cream-brown quiz card treatment', () => {
    const cssPath = resolve(__dirname, 'story-pet.discovery.css')
    const css = readFileSync(cssPath, 'utf8')

    expect(css).toMatch(/\.pet-discovery-quiz-background::after\s*\{[^}]*background:\s*linear-gradient\(180deg,\s*rgba\(82,\s*58,\s*31,\s*0\.26\),\s*rgba\(49,\s*31,\s*16,\s*0\.42\)\);/s)
    expect(css).toMatch(/\.pet-discovery-choice-panel\s*\{[^}]*border:\s*3px solid rgba\(144,\s*112,\s*73,\s*0\.55\);/s)
    expect(css).toMatch(/\.pet-discovery-choice-button\s*\{[^}]*border:\s*2px solid #6b4a2f;/s)
    expect(css).toMatch(/\.pet-discovery-choice-button\s*\{[^}]*border-radius:\s*24px;/s)
    expect(css).toMatch(/\.pet-discovery-choice-button\s*\{[^}]*background:\s*#fffaf2;/s)
    expect(css).toMatch(/\.pet-discovery-choice-button\s*\{[^}]*color:\s*#4a3422;/s)
    expect(css).toMatch(/\.pet-discovery-choice-button\s*\{[^}]*font-size:\s*clamp\(17px,\s*1\.7vw,\s*24px\);/s)
    expect(css).toMatch(/\.pet-discovery-choice-button\s*\{[^}]*box-shadow:\s*inset 0 0 0 1px rgba\(255,\s*255,\s*255,\s*0\.72\);/s)
    expect(css).toMatch(/\.pet-discovery-choice-button:hover,[^}]*\{[^}]*background:\s*#fff2dc;/s)
    expect(css).toMatch(/\.pet-discovery-choice-button:hover,[^}]*\{[^}]*border-color:\s*#7a5433;/s)
    expect(css).toMatch(/\.pet-discovery-choice-badge\s*\{[^}]*border-radius:\s*999px;/s)
    expect(css).toMatch(/\.pet-discovery-choice-badge\s*\{[^}]*background:\s*#f3e0c2;/s)
  })

  it('defines a dedicated quiz speech bubble with desktop and mobile placement rules', () => {
    const cssPath = resolve(__dirname, 'story-pet.discovery.css')
    const css = readFileSync(cssPath, 'utf8')

    expect(css).toMatch(/\.pet-discovery-quiz-guide\s*\{[^}]*position:\s*absolute;/s)
    expect(css).toMatch(/\.pet-discovery-quiz-guide\s*\{[^}]*left:\s*clamp\(18px,\s*3vw,\s*40px\);/s)
    expect(css).toMatch(/\.pet-discovery-quiz-guide-portrait\s*\{[^}]*border-radius:\s*22px;/s)
    expect(css).toMatch(/\.pet-discovery-quiz-guide-portrait\s*\{[^}]*background:\s*transparent;/s)
    expect(css).toMatch(/\.pet-discovery-quiz-guide-portrait\s*\{[^}]*border:\s*none;/s)
    expect(css).toMatch(/\.pet-discovery-quiz-guide-portrait\s*\{[^}]*box-shadow:\s*none;/s)
    expect(css).toMatch(/\.pet-discovery-quiz-bubble\s*\{[^}]*position:\s*absolute;/s)
    expect(css).toMatch(/\.pet-discovery-quiz-bubble\s*\{[^}]*left:\s*100%;/s)
    expect(css).toMatch(/\.pet-discovery-quiz-bubble\s*\{[^}]*transform:\s*translateX\(-50%\);/s)
    expect(css).toMatch(/\.pet-discovery-quiz-bubble\s*\{[^}]*bottom:\s*calc\(100%\s*\+\s*20px\);/s)
    expect(css).toMatch(/\.pet-discovery-quiz-bubble\s*\{[^}]*width:\s*max-content;/s)
    expect(css).toMatch(/\.pet-discovery-quiz-bubble\s*\{[^}]*max-width:\s*none;/s)
    expect(css).toMatch(/\.pet-discovery-quiz-bubble\s*\{[^}]*border-radius:\s*24px;/s)
    expect(css).toMatch(/\.pet-discovery-quiz-bubble::after\s*\{[^}]*left:\s*40%;/s)
    expect(css).toMatch(/\.pet-discovery-quiz-bubble::after\s*\{[^}]*transform:\s*translateX\(-50%\);/s)
    expect(css).toMatch(/\.pet-discovery-quiz-bubble::after\s*\{[^}]*border-top:\s*18px solid #fff8ec;/s)
    expect(css).toMatch(/\.pet-discovery-quiz-bubble-text\s*\{[^}]*font-size:\s*clamp\(16px,\s*1\.45vw,\s*20px\);/s)
    expect(css).toMatch(/\.pet-discovery-quiz-bubble-text\s*\{[^}]*white-space:\s*nowrap;/s)
    expect(css).toMatch(/@media \(max-width:\s*560px\)\s*\{[\s\S]*\.pet-discovery-quiz-guide\s*\{[^}]*left:\s*12px;/s)
    expect(css).toMatch(/@media \(max-width:\s*560px\)\s*\{[\s\S]*\.pet-discovery-quiz-bubble\s*\{[^}]*left:\s*50%;/s)
    expect(css).toMatch(/@media \(max-width:\s*560px\)\s*\{[\s\S]*\.pet-discovery-quiz-bubble\s*\{[^}]*bottom:\s*calc\(100%\s*\+\s*8px\);/s)
    expect(css).toMatch(/@media \(max-width:\s*560px\)\s*\{[\s\S]*\.pet-discovery-quiz-bubble::after\s*\{[^}]*left:\s*50%;/s)
  })
})
