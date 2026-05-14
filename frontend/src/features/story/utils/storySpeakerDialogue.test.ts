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

  it('uses the delivery portrait at the common panel position for Cappy arrival dialogue', () => {
    const scene: StoryScene = {
      id: 'onboarding-s013',
      sourceId: 'S013',
      chapter: 'Ch.01',
      kind: 'dialogue',
      title: 'cappy arrival',
      speaker: '\uCE74\uD53C',
      body: 'body',
      characters: [
        {
          id: 'cappy',
          name: '\uCE74\uD53C',
          position: 'left',
          speaking: true,
        },
      ],
    }

    expect(getStorySpeakerDialogueConfig(scene)).toMatchObject({
      characterName: '\uCE74\uD53C',
      characterImageSrc: expect.stringContaining('cappy_delivery_portrait'),
      position: 'left',
    })
    expect(getStorySpeakerDialogueConfig(scene)?.portraitClassName).toBeUndefined()
  })

  it('uses the running delivery frame for the Cappy late line', () => {
    const scene: StoryScene = {
      id: 'onboarding-s049',
      sourceId: 'S049',
      chapter: 'Ch.01',
      kind: 'dialogue',
      title: 'cappy welcome',
      speaker: '\uCE74\uD53C',
      body: 'body',
      characters: [
        {
          id: '\uCE74\uD53C',
          name: '\uCE74\uD53C',
          position: 'left',
          speaking: true,
        },
      ],
    }

    expect(getStorySpeakerDialogueConfig(scene)).toMatchObject({
      characterName: '\uCE74\uD53C',
      characterImageSrc: expect.stringContaining('cappy_delivery_run_1'),
      position: 'left',
    })
    expect(getStorySpeakerDialogueConfig(scene)?.portraitClassName).toBeUndefined()
  })

  it('uses the town entry AI portrait for onboarding registration guide dialogue', () => {
    const scene: StoryScene = {
      id: 'onboarding-s019',
      sourceId: 'S019',
      chapter: 'Ch.01',
      kind: 'dialogue',
      title: 'registration guide',
      speaker: '\uC785\uAD6C AI',
      body: 'body',
      characters: [
        {
          id: '\uC785\uAD6C AI',
          name: '\uC785\uAD6C AI',
          position: 'left',
          speaking: true,
        },
      ],
    }

    expect(getStorySpeakerDialogueConfig(scene)).toMatchObject({
      characterName: '\uC785\uAD6C AI',
      characterImageSrc: expect.stringContaining('town_entry_ai'),
      portraitClassName: 'onboarding-entry-ai-portrait',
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
      speaker: '\uC785\uAD6C AI',
      body: 'body',
      characters: [
        {
          id: '\uC785\uAD6C AI',
          name: '\uC785\uAD6C AI',
          position: 'right',
          speaking: true,
        },
      ],
    }

    expect(getStorySpeakerDialogueConfig(scene)).toMatchObject({
      characterName: '\uC785\uAD6C AI',
      characterImageSrc: expect.stringContaining('town_entry_ai_failure_1'),
      portraitClassName: 'onboarding-entry-ai-portrait onboarding-entry-ai-portrait-failure',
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
      speaker: '\uD50C\uB808\uC774\uC5B4',
      body: 'body',
      characters: [
        {
          id: '\uD50C\uB808\uC774\uC5B4',
          name: '\uD50C\uB808\uC774\uC5B4',
          position: 'left',
          speaking: true,
        },
      ],
    }

    expect(getStorySpeakerDialogueConfig(scene)).toMatchObject({
      characterName: '\uD50C\uB808\uC774\uC5B4',
      characterImageSrc: expect.stringContaining('player_curious_1'),
      portraitClassName: 'onboarding-player-portrait',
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
      speaker: '\uD50C\uB808\uC774\uC5B4',
      body: 'body',
      characters: [
        {
          id: '\uD50C\uB808\uC774\uC5B4',
          name: '\uD50C\uB808\uC774\uC5B4',
          position: 'left',
          speaking: true,
        },
      ],
    }

    expect(getStorySpeakerDialogueConfig(scene)).toMatchObject({
      characterImageSrc: expect.stringContaining('player_portrait'),
      portraitClassName: 'onboarding-player-portrait-mirror',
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
      speaker: '\uD50C\uB808\uC774\uC5B4',
      body: 'body',
      characters: [
        {
          id: '\uD50C\uB808\uC774\uC5B4',
          name: '\uD50C\uB808\uC774\uC5B4',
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
