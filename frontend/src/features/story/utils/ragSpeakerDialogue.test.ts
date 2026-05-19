import { describe, expect, it } from 'vitest'

import { getRagSpeakerDialogueConfig } from './ragSpeakerDialogue'

const PLAYER_SPEAKER = '\uD50C\uB808\uC774\uC5B4'
const AI_SPEAKER = '\uC544\uC774'
const HOHO_SPEAKER = '\uD638\uD638'
const OFFICE_AI_SPEAKER = '\uC0AC\uBB34\uC18C AI'
const CAPPY_SPEAKER = '\uCE74\uD53C'

describe('getRagSpeakerDialogueConfig', () => {
  it('maps the player speaker to the right dialogue preset after trimming', () => {
    expect(getRagSpeakerDialogueConfig('RAG', `  ${PLAYER_SPEAKER}  `)).toMatchObject({
      characterName: PLAYER_SPEAKER,
      position: 'right',
      portraitClassName: 'rag-portrait rag-portrait-player',
    })
  })

  it('maps non-player RAG speakers to the left dialogue preset', () => {
    expect(getRagSpeakerDialogueConfig('RAG', HOHO_SPEAKER)).toMatchObject({
      characterName: HOHO_SPEAKER,
      position: 'left',
      portraitClassName: 'rag-portrait rag-portrait-hoho',
    })
    expect(getRagSpeakerDialogueConfig('RAG', AI_SPEAKER)).toMatchObject({
      characterName: AI_SPEAKER,
      position: 'left',
      portraitClassName: 'rag-portrait rag-portrait-ai',
    })
    expect(getRagSpeakerDialogueConfig('RAG', OFFICE_AI_SPEAKER)).toMatchObject({
      characterName: OFFICE_AI_SPEAKER,
      position: 'left',
      portraitClassName: 'rag-portrait rag-portrait-community-bot',
    })
    expect(getRagSpeakerDialogueConfig('RAG', CAPPY_SPEAKER)).toMatchObject({
      characterName: CAPPY_SPEAKER,
      position: 'left',
      portraitClassName: 'rag-portrait rag-portrait-cappy',
    })
  })

  it('returns null for unknown RAG speakers to preserve the panel fallback', () => {
    expect(getRagSpeakerDialogueConfig('RAG', '\uC8FC\uBBFC \uB300\uD45C')).toBeNull()
    expect(getRagSpeakerDialogueConfig('RAG', '   ')).toBeNull()
  })

  it('returns null for non-RAG scenarios so they never use the RAG mapping', () => {
    expect(getRagSpeakerDialogueConfig('PET', PLAYER_SPEAKER)).toBeNull()
    expect(getRagSpeakerDialogueConfig('MNIST', HOHO_SPEAKER)).toBeNull()
  })

  it('uses the checked-in portrait assets for each mapped speaker', () => {
    expect(getRagSpeakerDialogueConfig('RAG', PLAYER_SPEAKER)?.characterImageSrc).toContain(
      'characters/player/player_idle_1',
    )
    expect(getRagSpeakerDialogueConfig('RAG', PLAYER_SPEAKER, 2)?.characterImageSrc).toContain(
      'characters/player2/player_idle_1',
    )
    expect(getRagSpeakerDialogueConfig('RAG', AI_SPEAKER)?.characterImageSrc).toContain('ai-idle-1.webp')
    expect(getRagSpeakerDialogueConfig('RAG', HOHO_SPEAKER)?.characterImageSrc).toContain('hoho_holding_book_portrait.webp')
    expect(getRagSpeakerDialogueConfig('RAG', OFFICE_AI_SPEAKER)?.characterImageSrc).toContain(
      'community_center_bot_pixel_obj1.webp',
    )
    expect(getRagSpeakerDialogueConfig('RAG', CAPPY_SPEAKER)?.characterImageSrc).toContain('cappy_delivery_portrait.webp')
  })
})
