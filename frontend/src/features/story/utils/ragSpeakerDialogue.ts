import aiIdleSrc from '@/assets/sprites/characters/portraits/ai-idle-1.webp'
import communityCenterBotSrc from '@/assets/sprites/characters/portraits/community_center_bot_pixel_obj1.webp'
import playerPortraitSrc from '@/assets/sprites/characters/portraits/player_portrait.webp'
import cappyDeliveryPortraitSrc from '@/assets/sprites/characters/portraits/cappy_delivery_portrait.webp'
import hohoHoldingBookPortraitSrc from '@/assets/sprites/characters/portraits/hoho_holding_book_portrait.webp'

import type { LearningScenarioCode } from './storyProgress'

type RagSpeakerDialogueConfig = {
  characterName: string
  characterImageSrc: string
  position: 'left' | 'right'
  portraitClassName: string
  portraitBottomOffset?: string
}

const PLAYER_SPEAKER = '\uD50C\uB808\uC774\uC5B4'
const AI_SPEAKER = '\uC544\uC774'
const HOHO_SPEAKER = '\uD638\uD638'
const OFFICE_AI_SPEAKER = '\uC0AC\uBB34\uC18C AI'
const CAPPY_SPEAKER = '\uCE74\uD53C'

const RAG_SPEAKER_DIALOGUE_CONFIGS: Record<string, RagSpeakerDialogueConfig> = {
  [PLAYER_SPEAKER]: {
    characterName: PLAYER_SPEAKER,
    characterImageSrc: playerPortraitSrc,
    position: 'right',
    portraitClassName: 'rag-portrait rag-portrait-player',
    portraitBottomOffset: '-150px',
  },
  [AI_SPEAKER]: {
    characterName: AI_SPEAKER,
    characterImageSrc: aiIdleSrc,
    position: 'left',
    portraitClassName: 'rag-portrait rag-portrait-ai',
    portraitBottomOffset: '-80px',
  },
  [HOHO_SPEAKER]: {
    characterName: HOHO_SPEAKER,
    characterImageSrc: hohoHoldingBookPortraitSrc,
    position: 'left',
    portraitClassName: 'rag-portrait rag-portrait-hoho',
    portraitBottomOffset: '-70px',
  },
  [OFFICE_AI_SPEAKER]: {
    characterName: OFFICE_AI_SPEAKER,
    characterImageSrc: communityCenterBotSrc,
    position: 'left',
    portraitClassName: 'rag-portrait rag-portrait-community-bot',
    portraitBottomOffset: '-100px',
  },
  [CAPPY_SPEAKER]: {
    characterName: CAPPY_SPEAKER,
    characterImageSrc: cappyDeliveryPortraitSrc,
    position: 'left',
    portraitClassName: 'rag-portrait rag-portrait-cappy',
    portraitBottomOffset: '-70px',
  },
}

const RAG_SPEAKER_ALIASES: Record<string, keyof typeof RAG_SPEAKER_DIALOGUE_CONFIGS> = {
  [PLAYER_SPEAKER]: PLAYER_SPEAKER,
  [AI_SPEAKER]: AI_SPEAKER,
  [HOHO_SPEAKER]: HOHO_SPEAKER,
  [OFFICE_AI_SPEAKER]: OFFICE_AI_SPEAKER,
  [CAPPY_SPEAKER]: CAPPY_SPEAKER,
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
