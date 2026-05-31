import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

describe('MnistGameScreen SFX contract', () => {
  it('uses the requested falling mail level sequence', () => {
    const gameSource = readFileSync(resolve(__dirname, 'MnistGameScreen.tsx'), 'utf8')
    const expectedLevelSequence = [
      '{ fallMs: 5100, spawnMs: 2100, maxConcurrent: 3 }',
      '{ fallMs: 4100, spawnMs: 1500, maxConcurrent: 3 }',
      '{ fallMs: 3300, spawnMs: 1100, maxConcurrent: 4 }',
      '{ fallMs: 3000, spawnMs: 780, maxConcurrent: 5 }',
      '{ fallMs: 3000, spawnMs: 780, maxConcurrent: 6 }',
      '{ fallMs: 3000, spawnMs: 780, maxConcurrent: 7 }',
      '{ fallMs: 3000, spawnMs: 780, maxConcurrent: 7 }',
      '{ fallMs: 3000, spawnMs: 780, maxConcurrent: 7 }',
    ]

    expect(gameSource).toContain(`const LEVEL_CONFIGS = [
  ${expectedLevelSequence.join(',\n  ')},
]`)
    expect(gameSource).toContain('const MAX_CONCURRENT_CAP = 7')
  })

  it('plays recognition result SFX in the falling mail game', () => {
    const gameSource = readFileSync(resolve(__dirname, 'MnistGameScreen.tsx'), 'utf8')
    const sfxSource = readFileSync(
      resolve(__dirname, '../../story/shared/hooks/useSFX.ts'),
      'utf8',
    )

    expect(gameSource).toContain("import { useSFX } from '@/features/story/shared/hooks/useSFX'")
    expect(gameSource).toContain("playSFX('mnist_game_recognition_success', false, 0.65)")
    expect(gameSource).toContain(
      "playSFX('mnist_game_recognition_failure', false, 0.55, { stopAfterMs: 900 })",
    )
    expect(sfxSource).toContain(
      'mnist_game_recognition_success: "/assets/audio/sfx_mnist_game_recognition_success.mp3"',
    )
    expect(sfxSource).toContain(
      'mnist_game_recognition_failure: "/assets/audio/sfx_mnist_game_recognition_failure.mp3"',
    )
  })
})
