import postOfficeBotSrc from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_obj1.webp'
import aiIdleSrc from '@/assets/sprites/characters/ai/ai-idle.webp'
import cappyIdleSrc from '@/assets/sprites/characters/cappy/cappy-idle.webp'
import tempUserSrc from '@/assets/sprites/characters/temp_user.webp'
import wonniIdleSrc from '@/assets/sprites/characters/wonni/wonni-idle.webp'

type ResolveStoryCharacterPortraitParams = {
  portraitKey?: string
  characterName: string
}

const STORY_CHARACTER_PORTRAITS_BY_KEY: Partial<Record<string, string>> = {
  aiIdle: aiIdleSrc,
  cappyIdle: cappyIdleSrc,
  wonniIdle: wonniIdleSrc,
  postOfficeBot: postOfficeBotSrc,
  tempUser: tempUserSrc,
}

const STORY_CHARACTER_PORTRAITS_BY_NAME: Partial<Record<string, string>> = {
  아이: aiIdleSrc,
  카피: cappyIdleSrc,
  워니: wonniIdleSrc,
  '우체국 AI': postOfficeBotSrc,
  플레이어: tempUserSrc,
}

export function resolveStoryCharacterPortrait({ portraitKey, characterName }: ResolveStoryCharacterPortraitParams) {
  if (portraitKey && STORY_CHARACTER_PORTRAITS_BY_KEY[portraitKey]) {
    return STORY_CHARACTER_PORTRAITS_BY_KEY[portraitKey]
  }

  return STORY_CHARACTER_PORTRAITS_BY_NAME[characterName]
}
