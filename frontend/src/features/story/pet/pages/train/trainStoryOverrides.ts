import shelterBotPortraitSrc from '@/assets/sprites/characters/portraits/botwihtpet1.webp'
import { getPlayerCharacterAssets } from '@/features/story/utils/playerCharacterAssets'

export type ReflectionDialogueLine = { speaker: 'bot' | 'squirrel'; text: string }

export const TRAIN1_REFLECTION_DIALOGUE: ReflectionDialogueLine[] = [
  { speaker: 'bot', text: '와! 20장이나 배웠어요!' },
  { speaker: 'squirrel', text: '아직 많이 헷갈리는 거 같은데..' },
]

export const TRAIN2_REFLECTION_DIALOGUE: ReflectionDialogueLine[] = [
  { speaker: 'squirrel', text: '우와! 아까보다 훨씬 잘 맞힌다!' },
  { speaker: 'bot', text: '강아지와 고양이도 모습이 정말 다양하네요!' },
]

export function getTrain1SquirrelAnimationFrames(characterId: number | null | undefined) {
  return getPlayerCharacterAssets(characterId).curiousFrames
}

export function getTrain2SquirrelAnimationFrames(characterId: number | null | undefined) {
  return getPlayerCharacterAssets(characterId).clapFrames
}

export const TRAIN1_BOT_PORTRAIT_SRC = shelterBotPortraitSrc
