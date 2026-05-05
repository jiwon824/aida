import { describe, expect, it } from 'vitest'

import type { StoryScene } from '../types'
import { getStorySpeakerDialogueConfig } from './storySpeakerDialogue'

describe('getStorySpeakerDialogueConfig', () => {
  it('returns the speaking left-positioned character as a character dialogue config', () => {
    const scene: StoryScene = {
      id: 'onboarding-s-left',
      chapter: 'Ch.01',
      kind: 'dialogue',
      title: 'left',
      speaker: '아이',
      body: 'body',
      characters: [
        {
          id: 'ai',
          name: '아이',
          position: 'left',
          speaking: true,
          portraitKey: 'aiIdle',
        },
      ],
    }

    expect(getStorySpeakerDialogueConfig(scene)).toMatchObject({
      characterName: '아이',
      position: 'left',
    })
    expect(getStorySpeakerDialogueConfig(scene)?.characterImageSrc).toContain('ai-idle')
  })

  it('returns the speaking right-positioned character when present', () => {
    const scene: StoryScene = {
      id: 'onboarding-s-right',
      chapter: 'Ch.01',
      kind: 'dialogue',
      title: 'right',
      speaker: '플레이어',
      body: 'body',
      characters: [
        {
          id: 'player',
          name: '플레이어',
          position: 'right',
          speaking: true,
        },
      ],
    }

    expect(getStorySpeakerDialogueConfig(scene)).toMatchObject({
      characterName: '플레이어',
      position: 'right',
    })
  })

  it('falls back to the generic dialogue panel when the speaking character is centered', () => {
    const scene: StoryScene = {
      id: 'onboarding-s-center',
      chapter: 'Ch.01',
      kind: 'dialogue',
      title: 'center',
      speaker: '내레이션',
      body: 'body',
      characters: [
        {
          id: 'narrator',
          name: '내레이션',
          position: 'center',
          speaking: true,
        },
      ],
    }

    expect(getStorySpeakerDialogueConfig(scene)).toBeNull()
  })

  it('falls back to the generic dialogue panel when no speaking character exists', () => {
    const scene: StoryScene = {
      id: 'onboarding-s-none',
      chapter: 'Ch.01',
      kind: 'dialogue',
      title: 'none',
      speaker: '아이',
      body: 'body',
      characters: [
        {
          id: 'ai',
          name: '아이',
          position: 'left',
          speaking: false,
        },
      ],
    }

    expect(getStorySpeakerDialogueConfig(scene)).toBeNull()
  })
})
