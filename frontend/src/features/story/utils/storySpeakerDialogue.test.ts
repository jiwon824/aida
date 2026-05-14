import { describe, expect, it } from 'vitest'

import type { StoryScene } from '../types'
import { getStorySpeakerDialogueConfig } from './storySpeakerDialogue'

const CAPPY_NAME = '카피'
const ENTRY_AI_NAME = '입구 AI'
const PLAYER_NAME = '플레이어'

const GUIDE_AI_NAME = '\uC544\uC774'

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

  it('uses the delivery portrait at the common panel position for Cappy arrival dialogue', () => {
    const scene: StoryScene = {
      id: 'onboarding-s013',
      sourceId: 'S013',
      chapter: 'Ch.01',
      kind: 'dialogue',
      title: 'cappy arrival',
      speaker: CAPPY_NAME,
      body: 'body',
      characters: [
        {
          id: 'cappy',
          name: CAPPY_NAME,
          position: 'left',
          speaking: true,
        },
      ],
    }

    expect(getStorySpeakerDialogueConfig(scene)).toMatchObject({
      characterName: CAPPY_NAME,
      characterImageSrc: expect.stringContaining('cappy_delivery_portrait'),
      portraitBottomOffset: '-60px',
      portraitClassName: 'onboarding-cappy-delivery-portrait',
      position: 'left',
    })
  })

  it('uses the running delivery frame for the Cappy late line', () => {
    const scene: StoryScene = {
      id: 'onboarding-s049',
      sourceId: 'S049',
      chapter: 'Ch.01',
      kind: 'dialogue',
      title: 'cappy welcome',
      speaker: CAPPY_NAME,
      body: 'body',
      characters: [
        {
          id: CAPPY_NAME,
          name: CAPPY_NAME,
          position: 'left',
          speaking: true,
        },
      ],
    }

    expect(getStorySpeakerDialogueConfig(scene)).toMatchObject({
      characterName: CAPPY_NAME,
      characterImageSrc: expect.stringContaining('cappy_delivery_run_1'),
      portraitBottomOffset: '-60px',
      portraitClassName: 'onboarding-cappy-delivery-portrait',
      position: 'left',
    })
  })

  it('uses the town entry AI portrait for onboarding registration guide dialogue', () => {
    const scene: StoryScene = {
      id: 'onboarding-s019',
      sourceId: 'S019',
      chapter: 'Ch.01',
      kind: 'dialogue',
      title: 'registration guide',
      speaker: ENTRY_AI_NAME,
      body: 'body',
      characters: [
        {
          id: ENTRY_AI_NAME,
          name: ENTRY_AI_NAME,
          position: 'left',
          speaking: true,
        },
      ],
    }

    expect(getStorySpeakerDialogueConfig(scene)).toMatchObject({
      characterName: ENTRY_AI_NAME,
      characterImageSrc: expect.stringContaining('town_entry_ai'),
      portraitBottomOffset: '-130px',
      portraitClassName: 'onboarding-entry-ai-portrait onboarding-entry-ai-portrait-idle',
      position: 'left',
    })
  })

  it('uses the first broken town entry AI portrait once the unsupported claim starts', () => {
    const scene: StoryScene = {
      id: 'onboarding-s026',
      sourceId: 'S026',
      chapter: 'Ch.01',
      kind: 'dialogue',
      title: 'unsupported claim',
      speaker: ENTRY_AI_NAME,
      body: 'body',
      characters: [
        {
          id: ENTRY_AI_NAME,
          name: ENTRY_AI_NAME,
          position: 'right',
          speaking: true,
        },
      ],
    }

    expect(getStorySpeakerDialogueConfig(scene)).toMatchObject({
      characterName: ENTRY_AI_NAME,
      characterImageSrc: expect.stringContaining('town_entry_ai_failure_1'),
      portraitBottomOffset: '-130px',
      portraitClassName: 'onboarding-entry-ai-portrait onboarding-entry-ai-portrait-idle onboarding-entry-ai-portrait-failure',
      position: 'right',
    })
  })

  it('uses the player confused asset for the onboarding rebuttal line', () => {
    const scene: StoryScene = {
      id: 'onboarding-s022',
      sourceId: 'S022',
      chapter: 'Ch.01',
      kind: 'dialogue',
      title: 'player confused',
      speaker: PLAYER_NAME,
      body: 'body',
      characters: [
        {
          id: PLAYER_NAME,
          name: PLAYER_NAME,
          position: 'left',
          speaking: true,
        },
      ],
    }

    expect(getStorySpeakerDialogueConfig(scene)).toMatchObject({
      characterName: PLAYER_NAME,
      characterImageSrc: expect.stringContaining('player_curious_1'),
      portraitBottomOffset: '-90px',
      portraitClassName: 'onboarding-player-portrait onboarding-player-curious-portrait',
      position: 'left',
    })
  })

  it('mirrors the default onboarding player portrait when the player speaks on the left', () => {
    const scene: StoryScene = {
      id: 'onboarding-s050',
      sourceId: 'S050',
      chapter: 'Ch.01',
      kind: 'dialogue',
      title: 'player left',
      speaker: PLAYER_NAME,
      body: 'body',
      characters: [
        {
          id: PLAYER_NAME,
          name: PLAYER_NAME,
          position: 'left',
          speaking: true,
        },
      ],
    }

    expect(getStorySpeakerDialogueConfig(scene)).toMatchObject({
      characterImageSrc: expect.stringContaining('player_idle_1'),
      portraitBottomOffset: '-85px',
      portraitClassName: 'onboarding-player-portrait onboarding-player-default-portrait onboarding-player-portrait-mirror',
      position: 'left',
    })
  })

  it('uses the pet AI portrait placement for onboarding guide AI dialogue', () => {
    const scene: StoryScene = {
      id: 'onboarding-s056',
      sourceId: 'S056',
      chapter: 'Ch.01',
      kind: 'dialogue',
      title: 'guide ai',
      speaker: GUIDE_AI_NAME,
      body: 'body',
      characters: [
        {
          id: GUIDE_AI_NAME,
          name: GUIDE_AI_NAME,
          position: 'left',
          speaking: true,
          portraitKey: 'aiIdle',
        },
      ],
    }

    expect(getStorySpeakerDialogueConfig(scene)).toMatchObject({
      characterName: GUIDE_AI_NAME,
      characterImageSrc: expect.stringContaining('ai-idle'),
      portraitBottomOffset: '-80px',
      portraitClassName: 'onboarding-ai-dialogue-portrait',
      position: 'left',
    })
  })

  it('keeps onboarding player portrait direction scoped away from non-onboarding scenes', () => {
    const scene: StoryScene = {
      id: 'rag-s-player',
      sourceId: 'S050',
      chapter: 'Ch.01',
      kind: 'dialogue',
      title: 'player outside onboarding',
      speaker: PLAYER_NAME,
      body: 'body',
      characters: [
        {
          id: PLAYER_NAME,
          name: PLAYER_NAME,
          position: 'left',
          speaking: true,
        },
      ],
    }

    expect(getStorySpeakerDialogueConfig(scene)?.portraitClassName).toBeUndefined()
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
