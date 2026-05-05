import { describe, expect, it } from 'vitest'

import { getRagSpeakerDialogueConfig } from './ragSpeakerDialogue'

describe('getRagSpeakerDialogueConfig', () => {
  it('maps the player speaker to the left dialogue preset after trimming', () => {
    expect(getRagSpeakerDialogueConfig('RAG', '  플레이어  ')).toMatchObject({
      characterName: '플레이어',
      position: 'left',
    })
  })

  it('maps non-player RAG speakers to the right dialogue preset', () => {
    expect(getRagSpeakerDialogueConfig('RAG', '호호')).toMatchObject({
      characterName: '호호',
      position: 'right',
    })
    expect(getRagSpeakerDialogueConfig('RAG', '아이')).toMatchObject({
      characterName: '아이',
      position: 'right',
    })
    expect(getRagSpeakerDialogueConfig('RAG', '사무소 AI')).toMatchObject({
      characterName: '사무소 AI',
      position: 'right',
    })
    expect(getRagSpeakerDialogueConfig('RAG', '카피')).toMatchObject({
      characterName: '카피',
      position: 'right',
    })
  })

  it('returns null for unknown RAG speakers to preserve the panel fallback', () => {
    expect(getRagSpeakerDialogueConfig('RAG', '주민')).toBeNull()
    expect(getRagSpeakerDialogueConfig('RAG', '   ')).toBeNull()
  })

  it('returns null for non-RAG scenarios so they never use the RAG mapping', () => {
    expect(getRagSpeakerDialogueConfig('PET', '플레이어')).toBeNull()
    expect(getRagSpeakerDialogueConfig('MNIST', '호호')).toBeNull()
  })

  it('uses the checked-in portrait assets for each mapped speaker', () => {
    expect(getRagSpeakerDialogueConfig('RAG', '플레이어')?.characterImageSrc).toContain('temp_user.png')
    expect(getRagSpeakerDialogueConfig('RAG', '아이')?.characterImageSrc).toContain('ai-idle-1.png')
    expect(getRagSpeakerDialogueConfig('RAG', '호호')?.characterImageSrc).toContain('hoho-idle-1.png')
    expect(getRagSpeakerDialogueConfig('RAG', '사무소 AI')?.characterImageSrc).toContain('community_center_bot_pixel.png')
    expect(getRagSpeakerDialogueConfig('RAG', '카피')?.characterImageSrc).toContain('cappy-idle-1.png')
  })
})
