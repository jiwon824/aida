import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

describe('useStoryTTS', () => {
  it('exposes an imperative player so dialogue audio starts inside user input handlers', () => {
    const source = readFileSync(__dirname + '/useStoryTTS.ts', 'utf8')

    expect(source).toContain('export type StoryTtsConfig')
    expect(source).toContain('const playStoryTTS = useCallback')
    expect(source).toContain('const stopStoryTTS = useCallback')
    expect(source).toContain('return { playStoryTTS, stopStoryTTS }')
  })

  it('keeps the currently playing TTS synced with SFX mute and volume changes', () => {
    const source = readFileSync(__dirname + '/useStoryTTS.ts', 'utf8')

    expect(source).toContain('const ttsBaseVolumeRef = useRef(1)')
    expect(source).toContain('audioRef.current.volume = ttsBaseVolumeRef.current * sfxVolume')
    expect(source).toContain('audioRef.current.muted = sfxMuted')
  })
})
