import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

describe('Pet story SFX level contract', () => {
  it('uses the boosted paper attach cue during the intro card absorb transition', () => {
    const introSource = readFileSync(
      resolve(__dirname, 'intro/PetTrainReadyPage.tsx'),
      'utf8',
    )
    const sfxHookSource = readFileSync(
      resolve(__dirname, '../../shared/hooks/useSFX.ts'),
      'utf8',
    )

    expect(introSource).toContain('playSFX("paper_attach", false, 1.0)')
    expect(sfxHookSource).toContain('paper_attach: "/assets/audio/sfx_paper_attach_loud.mp3"')
  })

  it('plays the reflection comparison switch cue at full volume', () => {
    const reflectionSource = readFileSync(
      resolve(__dirname, '../../../pet/components/PetReflectionScreen.tsx'),
      'utf8',
    )
    const sfxHookSource = readFileSync(
      resolve(__dirname, '../../shared/hooks/useSFX.ts'),
      'utf8',
    )

    expect(reflectionSource).toContain('playSFX("switch", false, 1.0)')
    expect(sfxHookSource).toContain('switch: "/assets/audio/sfx_switch_loud.mp3"')
  })
})