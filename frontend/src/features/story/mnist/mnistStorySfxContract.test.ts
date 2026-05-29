import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

function readSource(relativePath: string) {
  return readFileSync(resolve(__dirname, relativePath), 'utf8')
}

describe('MNIST story SFX contract', () => {
  const pencilWriteCall = "playSFX('pencil_write', true, 0.6, { playbackRate: 0.82 })"

  it('uses shared Pet SFX for the MNIST collection and training loop', () => {
    const source = readSource('../../mnist/components/MnistStoryExperience.tsx')

    expect(source).toContain("import { useSFX } from '@/features/story/shared/hooks/useSFX'")
    expect(source).toContain(pencilWriteCall)
    expect(source).toContain("playSFX('paper_attach'")
    expect(source).toContain("playSFX('augment_magic', false, 0.75)")
    expect(source).toContain("playSFX('pop', false, 0.45")
    expect(source).toContain("playSFX('mnist_star_coin', false, 0.8)")
    expect(source).toContain("playSFX('robot_repair'")
    expect(source).toContain("playSFX('mnist_scan', false, 0.65, { stopAfterMs: MIN_ANALYSIS_DURATION_MS })")
    expect(source).toContain("playSFX('mnist_correct', false, 0.7)")
    expect(source).toContain("setTimeout(() =>")
    expect(source).toContain("playSFX('mnist_incorrect', false, 0.42)")
    expect(source).toContain("}, 500)")
  })

  it('uses shared Pet SFX for discovery handwriting and mini choices', () => {
    const discoverySource = readSource('components/MnistDiscoveryHandwritingScene.tsx')
    const choiceSource = readSource('components/MnistMiniChoiceScene.tsx')

    expect(discoverySource).toContain("playSFX('mnist_scan', false, 0.65, { stopAfterMs: MIN_ANALYSIS_DURATION_MS })")
    expect(discoverySource).toContain(pencilWriteCall)
    expect(discoverySource).toContain("playSFX('mnist_read_result', false, 0.55)")
    expect(discoverySource).toContain("playSFX('click', false, 0.5")
    expect(choiceSource).toContain("playSFX('mnist_choice_cards', false, 0.75, { stopAfterMs: 900 })")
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
    expect(sfxHookSource).toContain('augment_magic: "/assets/audio/sfx_magic_augment.mp3"')
    expect(sfxHookSource).toContain('mnist_correct: "/assets/audio/sfx_mnist_correct.mp3"')
    expect(sfxHookSource).toContain('mnist_incorrect: "/assets/audio/sfx_mnist_incorrect.mp3"')
    expect(sfxHookSource).toContain('mnist_read_result: "/assets/audio/sfx_mnist_read_result.mp3"')
    expect(sfxHookSource).toContain('mnist_scan: "/assets/audio/sfx_mnist_scan.mp3"')
    expect(sfxHookSource).toContain('mnist_choice_cards: "/assets/audio/sfx_mnist_choice_cards.mp3"')
    expect(sfxHookSource).toContain('mnist_star_coin: "/assets/audio/sfx_mnist_star_coin.mp3"')
    expect(scenePanelSource).toContain("playSFX('cartoon_jump', false, 0.8)")
  })

  it('uses pencil write SFX across MNIST drawing surfaces', () => {
    const drawingSurfacePaths = [
      '../../mnist/components/MnistStoryExperience.tsx',
      'components/MnistDiscoveryHandwritingScene.tsx',
      '../../mnist/components/MnistHandwritingPad.tsx',
      '../../mnist/components/MnistDrawPanel.tsx',
      '../../mnist/components/MnistStoryTestPad.tsx',
      '../../mnist/components/MnistCollectScreen.tsx',
      '../../mnist/components/MnistSampleEditor.tsx',
    ]

    drawingSurfacePaths.forEach((path) => {
      expect(readSource(path), path).toContain(pencilWriteCall)
    })
  })

  it('stops the MNIST game pencil write SFX without affecting other game sounds', () => {
    const source = readSource('../../mnist/components/MnistGameCanvas.tsx')

    expect(source).toContain("import { SFX_PATHS } from '@/features/story/shared/hooks/useSFX'")
    expect(source).toContain('const audio = new Audio(SFX_PATHS.pencil_write)')
    expect(source).toContain('audio.volume = 0.6 * sfxVolumeRef.current')
    expect(source).toContain('audio.playbackRate = 0.82')
    expect(source).toContain('pencilStopTimerRef.current = window.setTimeout(stopPencilWriteSfx, 1000)')
    expect(source).toContain('stopPencilWrite: stopPencilWriteSfx')
  })
})
