import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

describe('Pet discovery SFX contract', () => {
  it('plays the repaired robot success cue when the first discovery scene starts', () => {
    const source = readFileSync(resolve(__dirname, 'PetDiscoveryPage.tsx'), 'utf8')

    expect(source).toContain('currentSceneId === "S079"')
    expect(source).toContain('playSFX("robot_repair"')
  })

  it('uses the dedicated blink cue for the worried flicker scene', () => {
    const source = readFileSync(resolve(__dirname, 'PetDiscoveryPage.tsx'), 'utf8')
    const sfxHookSource = readFileSync(
      resolve(__dirname, '../../../shared/hooks/useSFX.ts'),
      'utf8',
    )

    expect(source).toContain('currentSceneId === "S085"')
    expect(source).toContain('playSFX("robot_blink"')
    expect(source).not.toContain('playSFX("glitch"')
    expect(sfxHookSource).toContain('robot_blink: "/assets/audio/sfx_robot_blink.mp3"')
    expect(sfxHookSource).toContain('robot_repair: "/assets/audio/sfx_robot_repair.mp3"')
  })
})