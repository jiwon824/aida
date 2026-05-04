import aiIdleSrc from '@/assets/sprites/characters/ai/ai-idle.png'
import cappyIdleSrc from '@/assets/sprites/characters/cappy/cappy-idle.png'

const STORY_CHARACTER_PORTRAITS: Partial<Record<string, string>> = {
  아이: aiIdleSrc,
  카피: cappyIdleSrc,
}

export function resolveStoryCharacterPortrait(characterName: string) {
  return STORY_CHARACTER_PORTRAITS[characterName]
}
