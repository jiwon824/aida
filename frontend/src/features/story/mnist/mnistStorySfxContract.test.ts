import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

function readSource(relativePath: string) {
  return readFileSync(resolve(__dirname, relativePath), 'utf8')
}

describe('MNIST story SFX contract', () => {
  const pencilWriteCall = "playSFX('pencil_write', false, 0.6, { playbackRate: 0.82, stopAfterMs: 520 })"

  it('uses shared Pet SFX for the MNIST collection and training loop', () => {
    const source = readSource('../../mnist/components/MnistStoryExperience.tsx')

    expect(source).toContain("import { useSFX } from '@/features/story/shared/hooks/useSFX'")
    expect(source).toContain(pencilWriteCall)
    expect(source).toContain("playSFX('paper_attach'")
    expect(source).toContain("playSFX('pop', false, 0.45")
    expect(source).toContain("playSFX('twinkle'")
    expect(source).toContain("playSFX('robot_repair'")
    expect(source).toContain("playSFX('robot_blink'")
    expect(source).toContain("playSFX(resultDigit === state.targetDigit ? 'success' : 'pop_wrong'")
  })

  it('uses shared Pet SFX for discovery handwriting and mini choices', () => {
    const discoverySource = readSource('components/MnistDiscoveryHandwritingScene.tsx')
    const choiceSource = readSource('components/MnistMiniChoiceScene.tsx')

    expect(discoverySource).toContain("playSFX('robot_blink'")
    expect(discoverySource).toContain(pencilWriteCall)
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

  it('uses the cartoon jump SFX for the ready-to-train cheer jump', () => {
    const scenePanelSource = readSource('components/MnistStoryScenePanel.tsx')
    const sfxHookSource = readSource('../shared/hooks/useSFX.ts')

    expect(sfxHookSource).toContain('cartoon_jump: "/assets/audio/sfx_cartoon_jump.mp3"')
    expect(sfxHookSource).toContain('pencil_write: "/assets/audio/sfx_pencil_write.mp3"')
    expect(scenePanelSource).toContain("playSFX('cartoon_jump', false, 0.8)")
  })

  it('uses pencil write SFX across MNIST drawing surfaces', () => {
    const drawingSurfacePaths = [
      '../../mnist/components/MnistStoryExperience.tsx',
      'components/MnistDiscoveryHandwritingScene.tsx',
      '../../mnist/components/MnistHandwritingPad.tsx',
      '../../mnist/components/MnistDrawPanel.tsx',
      '../../mnist/components/MnistGameCanvas.tsx',
      '../../mnist/components/MnistStoryTestPad.tsx',
      '../../mnist/components/MnistCollectScreen.tsx',
      '../../mnist/components/MnistSampleEditor.tsx',
    ]

    drawingSurfacePaths.forEach((path) => {
      expect(readSource(path), path).toContain(pencilWriteCall)
    })
  })
})
