import aiIdleSrc from '@/assets/sprites/characters/ai/ai-idle-1.png'
import communityCenterBotSrc from '@/assets/sprites/characters/bot/rag/community_center_bot_pixel_obj1.png'
import cappyIdleSrc from '@/assets/sprites/characters/cappy/cappy-idle-1.png'
import hohoIdleSrc from '@/assets/sprites/characters/hoho/hoho-idle-1.png'
import tempUserSrc from '@/assets/sprites/characters/temp_user.png'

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
    characterImageSrc: hohoIdleSrc,
    position: 'left',
  },
  '사무소 AI': {
    characterName: '사무소 AI',
    characterImageSrc: communityCenterBotSrc,
    position: 'left',
  },
  카피: {
    characterName: '카피',
    characterImageSrc: cappyIdleSrc,
    position: 'left',
  },
}

export function getRagSpeakerDialogueConfig(
  scenarioCode: LearningScenarioCode,
  speaker: string,
): RagSpeakerDialogueConfig | null {
  if (scenarioCode !== 'RAG') return null

  const normalizedSpeaker = speaker.trim()
  if (!normalizedSpeaker) return null

  return RAG_SPEAKER_DIALOGUE_CONFIGS[normalizedSpeaker] ?? null
}
