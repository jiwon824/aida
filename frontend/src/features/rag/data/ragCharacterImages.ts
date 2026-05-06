import aiIdle from '@/assets/sprites/characters/ai/ai-idle-1.webp'
import aiReading from '@/assets/sprites/characters/ai/ai-reading.webp'
import aiSitting from '@/assets/sprites/characters/ai/ai-sitting.webp'
import cappyIdle from '@/assets/sprites/characters/cappy/cappy-idle-1.webp'
import cappyLetter from '@/assets/sprites/characters/cappy/cappy-letter.webp'
import cappySitting from '@/assets/sprites/characters/cappy/cappy-sitting.webp'
import hohoIdle from '@/assets/sprites/characters/hoho/hoho-idle-1.webp'
import hohoSitting from '@/assets/sprites/characters/hoho/hoho-sitting.webp'
import hohoTalking from '@/assets/sprites/characters/hoho/hoho-talking.webp'

export type RagCharacterName = 'ai' | 'hoho' | 'cappy'

export type RagCharacterPose = 'idle' | 'talking' | 'reading' | 'sitting' | 'letter'

export type RagCharacterImageMap = Record<
  RagCharacterName,
  Partial<Record<RagCharacterPose, string>>
>

export const RAG_CHARACTER_IMAGES: RagCharacterImageMap = {
  ai: {
    idle: aiIdle,
    reading: aiReading,
    sitting: aiSitting,
  },
  hoho: {
    idle: hohoIdle,
    talking: hohoTalking,
    sitting: hohoSitting,
  },
  cappy: {
    idle: cappyIdle,
    letter: cappyLetter,
    sitting: cappySitting,
  },
}

export function getRagCharacterImage(
  character: RagCharacterName,
  pose: RagCharacterPose = 'idle',
): string {
  return RAG_CHARACTER_IMAGES[character][pose] ?? RAG_CHARACTER_IMAGES[character].idle ?? ''
}
