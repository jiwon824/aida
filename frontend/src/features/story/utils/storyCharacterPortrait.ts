import aiIdleSrc from '@/assets/sprites/characters/ai/ai-idle.png'
import cappyIdleSrc from '@/assets/sprites/characters/cappy/cappy-idle.png'

type ResolveStoryCharacterPortraitParams = {
  portraitKey?: string
  characterName: string
}

const STORY_CHARACTER_PORTRAITS_BY_KEY: Partial<Record<string, string>> = {
  aiIdle: aiIdleSrc,
  cappyIdle: cappyIdleSrc,
}

const STORY_CHARACTER_PORTRAITS_BY_NAME: Partial<Record<string, string>> = {
  아이: aiIdleSrc,
  카피: cappyIdleSrc,
}

export function resolveStoryCharacterPortrait({ portraitKey, characterName }: ResolveStoryCharacterPortraitParams) {
  if (portraitKey && STORY_CHARACTER_PORTRAITS_BY_KEY[portraitKey]) {
    return STORY_CHARACTER_PORTRAITS_BY_KEY[portraitKey]
  }

  return STORY_CHARACTER_PORTRAITS_BY_NAME[characterName]
}
