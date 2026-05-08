import { describe, expect, it } from 'vitest'

import { getRagSpeakerDialogueConfig } from './ragSpeakerDialogue'

describe('getRagSpeakerDialogueConfig', () => {
  it('maps the player speaker to the right dialogue preset after trimming', () => {
    expect(getRagSpeakerDialogueConfig('RAG', '  플레이어  ')).toMatchObject({
      characterName: '플레이어',
      position: 'right',
    })
  })

  it('maps non-player RAG speakers to the left dialogue preset', () => {
    expect(getRagSpeakerDialogueConfig('RAG', '호호')).toMatchObject({
      characterName: '호호',
      position: 'left',
    })
    expect(getRagSpeakerDialogueConfig('RAG', '아이')).toMatchObject({
      characterName: '아이',
      position: 'left',
    })
    expect(getRagSpeakerDialogueConfig('RAG', '사무소 AI')).toMatchObject({
      characterName: '사무소 AI',
      position: 'left',
    })
    expect(getRagSpeakerDialogueConfig('RAG', '카피')).toMatchObject({
      characterName: '카피',
      position: 'left',
    })
  })

  it('returns null for unknown RAG speakers to preserve the panel fallback', () => {
    expect(getRagSpeakerDialogueConfig('RAG', '주민등록 책')).toBeNull()
    expect(getRagSpeakerDialogueConfig('RAG', '   ')).toBeNull()
  })

  it('returns null for non-RAG scenarios so they never use the RAG mapping', () => {
    expect(getRagSpeakerDialogueConfig('PET', '플레이어')).toBeNull()
    expect(getRagSpeakerDialogueConfig('MNIST', '호호')).toBeNull()
  })

  it('uses the checked-in portrait assets for each mapped speaker', () => {
    expect(getRagSpeakerDialogueConfig('RAG', '플레이어')?.characterImageSrc).toContain('temp_user.webp')
    expect(getRagSpeakerDialogueConfig('RAG', '아이')?.characterImageSrc).toContain('ai-idle-1.webp')
    expect(getRagSpeakerDialogueConfig('RAG', '호호')?.characterImageSrc).toContain('hoho_holding_book_portrait.webp')
    expect(getRagSpeakerDialogueConfig('RAG', '사무소 AI')?.characterImageSrc).toContain(
      'community_center_bot_pixel_obj1.webp',
    )
    expect(getRagSpeakerDialogueConfig('RAG', '카피')?.characterImageSrc).toContain('cappy_delivery_portrait.webp')
  })
})
