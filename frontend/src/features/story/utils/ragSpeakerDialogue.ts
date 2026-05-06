import aiIdleSrc from '@/assets/sprites/characters/ai/ai-idle-1.webp'
import communityCenterBotSrc from '@/assets/sprites/characters/bot/rag/community_center_bot_pixel_obj1.webp'
import cappyDeliveryPortraitSrc from '@/assets/sprites/story/rag/cappy_delivery_portrait.webp'
import hohoHoldingBookPortraitSrc from '@/assets/sprites/story/rag/hoho_holding_book_portrait.webp'
import tempUserSrc from '@/assets/sprites/characters/temp_user.webp'

import type { LearningScenarioCode } from './storyProgress'

type RagSpeakerDialogueConfig = {
  characterName: string
  characterImageSrc: string
  position: 'left' | 'right'
}

const RAG_SPEAKER_DIALOGUE_CONFIGS: Record<string, RagSpeakerDialogueConfig> = {
  플레이어: {
    characterName: '플레이어',
    characterImageSrc: tempUserSrc,
    position: 'right',
  },
  아이: {
    characterName: '아이',
    characterImageSrc: aiIdleSrc,
    position: 'left',
  },
  호호: {
    characterName: '호호',
    characterImageSrc: hohoHoldingBookPortraitSrc,
    position: 'left',
  },
  '사무소 AI': {
    characterName: '사무소 AI',
    characterImageSrc: communityCenterBotSrc,
    position: 'left',
  },
  카피: {
    characterName: '카피',
    characterImageSrc: cappyDeliveryPortraitSrc,
    position: 'left',
  },
}

const RAG_SPEAKER_ALIASES: Record<string, keyof typeof RAG_SPEAKER_DIALOGUE_CONFIGS> = {
  플레이어: '플레이어',
  아이: '아이',
  호호: '호호',
  '사무소 AI': '사무소 AI',
  카피: '카피',
}

export function getRagSpeakerDialogueConfig(
  scenarioCode: LearningScenarioCode,
  speaker: string,
): RagSpeakerDialogueConfig | null {
  if (scenarioCode !== 'RAG') return null

  const normalizedSpeaker = speaker.trim()
  if (!normalizedSpeaker) return null

  const mappedSpeaker = RAG_SPEAKER_ALIASES[normalizedSpeaker] ?? normalizedSpeaker
  return RAG_SPEAKER_DIALOGUE_CONFIGS[mappedSpeaker] ?? null
}
