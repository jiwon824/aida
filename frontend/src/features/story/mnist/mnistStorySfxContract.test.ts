import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

function readSource(relativePath: string) {
  return readFileSync(resolve(__dirname, relativePath), 'utf8')
}

describe('MNIST story SFX contract', () => {
  it('uses shared Pet SFX for the MNIST collection and training loop', () => {
    const source = readSource('../../mnist/components/MnistStoryExperience.tsx')

    expect(source).toContain("import { useSFX } from '@/features/story/shared/hooks/useSFX'")
    expect(source).toContain("playSFX('paper_attach'")
    expect(source).toContain("playSFX('success'")
    expect(source).toContain("playSFX('twinkle'")
    expect(source).toContain("playSFX('robot_repair'")
    expect(source).toContain("playSFX('robot_blink'")
    expect(source).toContain("playSFX(resultDigit === state.targetDigit ? 'success' : 'pop_wrong'")
  })

  it('uses shared Pet SFX for discovery handwriting and mini choices', () => {
    const discoverySource = readSource('components/MnistDiscoveryHandwritingScene.tsx')
    const choiceSource = readSource('components/MnistMiniChoiceScene.tsx')

    expect(discoverySource).toContain("playSFX('robot_blink'")
    expect(discoverySource).toContain("playSFX(resultDigit === targetDigit ? 'success' : 'pop_wrong'")
    expect(discoverySource).toContain("playSFX('click', false, 0.5")
    expect(choiceSource).toContain("playSFX(id === 'diverse' ? 'success' : 'pop_wrong'")
  })

  it('uses shared Pet SFX for correct and wrong feedback scenes', () => {
    const correctSource = readSource('components/MnistCorrectFeedbackScene.tsx')
    const wrongSource = readSource('components/MnistWrongFeedbackScene.tsx')

    expect(correctSource).toContain("playSFX('robot_blink'")
    expect(correctSource).toContain("playSFX('twinkle'")
    expect(wrongSource).toContain("playSFX('pop_wrong'")
    expect(wrongSource).toContain("playSFX('click', false, 0.5")
  })
})
